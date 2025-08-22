"""
Flask API for FHIR NLP Service - Production Ready
Provides REST endpoints for the React frontend
"""

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from fhir_nlp_service import FHIRNLPService
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)

# Configure CORS for production
if os.getenv('ENVIRONMENT') == 'production':
    # In production, only allow your frontend domain
    frontend_url = os.getenv('FRONTEND_URL', 'https://your-app.vercel.app')
    CORS(app, origins=[frontend_url])
else:
    # In development, allow all origins
    CORS(app)

# Initialize FHIR NLP Service
try:
    fhir_service = FHIRNLPService()
    logger.info("✅ FHIR NLP Service initialized successfully")
except Exception as e:
    logger.error(f"❌ Failed to initialize FHIR service: {e}")
    fhir_service = None


@app.route('/', methods=['GET'])
def home():
    """Home endpoint for health checking"""
    return jsonify({
        'message': 'FHIR AI Assistant API',
        'status': 'running',
        'version': '1.0.0',
        'endpoints': {
            'health': '/health',
            'query': '/query',
            'suggestions': '/suggestions',
            'conditions': '/conditions',
            'stats': '/stats'
        }
    })


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    status = {
        'status': 'healthy' if fhir_service else 'unhealthy',
        'service': 'FHIR NLP API',
        'version': '1.0.0',
        'environment': os.getenv('ENVIRONMENT', 'development'),
        'fhir_service': 'connected' if fhir_service else 'disconnected'
    }

    if fhir_service:
        try:
            # Test FHIR connection
            test_result = fhir_service.fhir.search_patients(fhir_service.nlp.parse("test"))
            status['fhir_server'] = 'reachable'
        except Exception as e:
            status['fhir_server'] = f'unreachable: {str(e)}'
            logger.warning(f"FHIR server check failed: {e}")

    return jsonify(status), 200 if status['status'] == 'healthy' else 503


@app.route('/query', methods=['POST'])
def process_query():
    """Main endpoint for processing natural language FHIR queries"""
    try:
        # Validate request
        if not request.is_json:
            return jsonify({'error': 'Request must be JSON'}), 400

        data = request.get_json()
        query = data.get('query', '').strip()

        if not query:
            return jsonify({'error': 'Query parameter is required'}), 400

        if not fhir_service:
            return jsonify({'error': 'FHIR service is not available'}), 503

        logger.info(f"🔍 Processing query: {query}")

        # Process the query
        result = fhir_service.query(query)

        logger.info(f"✅ Query processed successfully: {result['results']['patient_count']} patients found")

        return jsonify(result), 200

    except Exception as e:
        logger.error(f"❌ Query processing error: {e}")
        return jsonify({
            'error': 'Failed to process query',
            'details': str(e)
        }), 500


@app.route('/suggestions', methods=['GET'])
def get_suggestions():
    """Get query suggestions for autocomplete"""
    try:
        partial_query = request.args.get('q', '').lower()

        # Predefined suggestions
        all_suggestions = [
            "Show me all diabetic patients over 50",
            "Find female patients with hypertension",
            "List patients with asthma under 40",
            "Get male patients with depression",
            "Show patients over 65",
            "Find patients with fever",
            "Show female patients under 30",
            "Get blood pressure readings for patients",
            "Show glucose levels for diabetic patients",
            "Find patients with heart disease",
            "List patients with anxiety disorders",
            "Show patients with high blood pressure",
            "Get temperature readings for patients",
            "Find patients between 30 and 60",
            "Show patients with cancer",
            "List male patients over 40",
            "Find patients with headache",
            "Show patients with cough symptoms",
            "Get cholesterol levels for patients",
            "List patients with weight measurements"
        ]

        # Filter suggestions based on partial query
        if partial_query:
            filtered_suggestions = [
                suggestion for suggestion in all_suggestions
                if partial_query in suggestion.lower()
            ][:8]
        else:
            filtered_suggestions = all_suggestions[:8]

        return jsonify({
            'suggestions': filtered_suggestions,
            'query': partial_query
        }), 200

    except Exception as e:
        logger.error(f"❌ Suggestions error: {e}")
        return jsonify({'suggestions': [], 'error': str(e)}), 500


@app.route('/conditions', methods=['GET'])
def get_conditions():
    """Get available medical conditions"""
    try:
        if not fhir_service:
            return jsonify({'error': 'FHIR service not available'}), 503

        conditions = list(fhir_service.nlp.conditions.keys())
        observations = list(fhir_service.nlp.observations.keys())

        return jsonify({
            'conditions': conditions,
            'observations': observations,
            'total': len(conditions) + len(observations)
        }), 200

    except Exception as e:
        logger.error(f"❌ Conditions error: {e}")
        return jsonify({'conditions': [], 'error': str(e)}), 500


@app.route('/stats', methods=['GET'])
def get_stats():
    """Get service statistics"""
    try:
        stats = {
            'service_status': 'active' if fhir_service else 'inactive',
            'supported_conditions': len(fhir_service.nlp.conditions) if fhir_service else 0,
            'supported_observations': len(fhir_service.nlp.observations) if fhir_service else 0,
            'fhir_base_url': fhir_service.fhir.base_url if fhir_service else None,
            'environment': os.getenv('ENVIRONMENT', 'development'),
            'endpoints': [
                '/ - API information',
                '/health - Health check',
                '/query - Process natural language queries',
                '/suggestions - Get query suggestions',
                '/conditions - Get available conditions',
                '/stats - Service statistics'
            ]
        }

        return jsonify(stats), 200

    except Exception as e:
        logger.error(f"❌ Stats error: {e}")
        return jsonify({'error': str(e)}), 500


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'error': 'Endpoint not found',
        'available_endpoints': ['/', '/health', '/query', '/suggestions', '/conditions', '/stats']
    }), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    logger.error(f"Internal server error: {error}")
    return jsonify({
        'error': 'Internal server error',
        'message': 'Please check server logs for details'
    }), 500


if __name__ == '__main__':
    # Development server
    port = int(os.environ.get('PORT', 5000))
    debug = os.getenv('ENVIRONMENT', 'development') == 'development'

    logger.info("🚀 Starting FHIR NLP Flask API...")
    logger.info(f"🌍 Environment: {os.getenv('ENVIRONMENT', 'development')}")
    logger.info(f"🔗 CORS configured for: {os.getenv('FRONTEND_URL', 'all origins (development)')}")
    logger.info("📡 Available endpoints:")
    logger.info("   GET  / - API information")
    logger.info("   GET  /health - Health check")
    logger.info("   POST /query - Process NL queries")
    logger.info("   GET  /suggestions - Query suggestions")
    logger.info("   GET  /conditions - Medical conditions")
    logger.info("   GET  /stats - Service statistics")

    app.run(host='0.0.0.0', port=port, debug=debug)