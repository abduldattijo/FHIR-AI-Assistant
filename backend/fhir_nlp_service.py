"""
AI-Powered FHIR Query Service with Advanced NLP (spaCy)
Converts natural language queries to actual FHIR API requests
"""

import re
import requests
import spacy
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, field


@dataclass
class ParsedQuery:
    """Represents a parsed natural language query with negation support"""
    conditions: List[str] = field(default_factory=list)
    negated_conditions: List[str] = field(default_factory=list)
    observations: List[str] = field(default_factory=list)
    age_range: Optional[Tuple[int, int]] = None
    gender: Optional[str] = None


class NLPProcessor:
    """Advanced NLP processor using spaCy for entity and relationship extraction"""

    def __init__(self):
        # Load the spaCy model
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            print("Downloading spaCy model 'en_core_web_sm'...")
            spacy.cli.download("en_core_web_sm")
            self.nlp = spacy.load("en_core_web_sm")

        # --- Expanded Vocabulary ---
        self.conditions = {
            'diabetes': '44054006', 'diabetic': '44054006',
            'hypertension': '38341003', 'high blood pressure': '38341003',
            'asthma': '195967001',
            'depression': '35489007', 'depressive disorder': '35489007',
            'anxiety': '48694002', 'anxiety disorder': '48694002',
            'heart disease': '56265001', 'coronary artery disease': '53741008',
            'cancer': '363346000', 'malignant neoplasm': '363346000',
            'covid-19': '840539006', 'covid': '840539006',
            'fever': '386661006', 'pyrexia': '386661006',
            'cough': '49727002',
            'headache': '25064002',
            'pneumonia': '233604007',
            'stroke': '230690007'
        }

        self.observations = {
            'blood pressure': '85354-9',
            'heart rate': '8867-4', 'pulse': '8867-4',
            'body temperature': '8310-5', 'temperature': '8310-5',
            'body weight': '29463-7', 'weight': '29463-7',
            'body height': '8302-2', 'height': '8302-2',
            'glucose': '2339-0', 'blood sugar': '2339-0',
            'cholesterol': '2093-3',
            'oxygen saturation': '59408-5'
        }

    def parse(self, query: str) -> ParsedQuery:
        """Parse natural language query using spaCy"""
        doc = self.nlp(query.lower())
        parsed = ParsedQuery()

        # --- Entity Extraction with Negation Detection ---
        for token in doc:
            # Check for negation attached to a condition
            if token.text in self.conditions:
                is_negated = any(
                    child.dep_ == 'neg' or child.text in ['without', 'no'] for child in token.head.children)
                if is_negated:
                    parsed.negated_conditions.append(self.conditions[token.text])
                else:
                    parsed.conditions.append(self.conditions[token.text])

            # Simple check for observations
            if token.text in self.observations:
                parsed.observations.append(self.observations[token.text])

        # Use existing regex for age and gender as it's reliable
        parsed.age_range = self._extract_age(query.lower())
        parsed.gender = self._extract_gender(query.lower())

        # Remove duplicates
        parsed.conditions = list(set(parsed.conditions))
        parsed.negated_conditions = list(set(parsed.negated_conditions))
        parsed.observations = list(set(parsed.observations))

        return parsed

    def _extract_age(self, text: str) -> Optional[Tuple[int, int]]:
        over_match = re.search(r'(over|above|older than)\s+(\d+)', text)
        if over_match: return (int(over_match.group(2)), 120)
        under_match = re.search(r'(under|below|younger than)\s+(\d+)', text)
        if under_match: return (0, int(under_match.group(2)))
        between_match = re.search(r'between\s+(\d+)\s+and\s+(\d+)', text)
        if between_match: return tuple(map(int, between_match.groups()))
        return None

    def _extract_gender(self, text: str) -> Optional[str]:
        if 'female' in text or 'women' in text: return 'female'
        if 'male' in text or 'men' in text: return 'male'
        return None


class FHIRClient:
    """Firely FHIR server client"""

    def __init__(self, base_url: str = "https://server.fire.ly/r4"):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({'Accept': 'application/fhir+json'})

    def search_patients(self, parsed_query: ParsedQuery) -> Dict:
        params = {'_count': '20'}

        if parsed_query.gender:
            params['gender'] = parsed_query.gender

        if parsed_query.age_range:
            min_age, max_age = parsed_query.age_range
            today = datetime.now()
            birthdate_params = []
            if min_age > 0:
                min_birth = today - timedelta(days=min_age * 365.25)
                birthdate_params.append(f'le{min_birth.strftime("%Y-%m-%d")}')
            if max_age < 120:
                max_birth = today - timedelta(days=max_age * 365.25)
                birthdate_params.append(f'ge{max_birth.strftime("%Y-%m-%d")}')
            params['birthdate'] = birthdate_params

        # --- Handle Positive Conditions ---
        if parsed_query.conditions:
            params['_has:Condition:patient:code'] = ','.join(parsed_query.conditions)

        # --- Handle Negated Conditions ---
        if parsed_query.negated_conditions:
            params['_has:Condition:patient:code:not'] = ','.join(parsed_query.negated_conditions)

        if len(params) == 1:  # Only contains '_count'
            params['_sort'] = '-_lastUpdated'

        try:
            req = requests.Request('GET', f'{self.base_url}/Patient', params=params)
            prepared = self.session.prepare_request(req)
            print(f"### DEBUG: Executing FHIR URL: {prepared.url}")
            response = self.session.send(prepared)
            response.raise_for_status()
            return response.json()
        except requests.RequestException as e:
            print(f"Error querying patients: {e}")
            return {'entry': []}

    def search_observations(self, patient_ids: List[str], observation_codes: List[str]) -> Dict:
        if not patient_ids or not observation_codes: return {'entry': []}
        params = {
            'subject': ','.join([f'Patient/{pid}' for pid in patient_ids[:10]]),
            'code': ','.join([f'http://loinc.org|{code}' for code in observation_codes]),
            '_count': '50'
        }
        try:
            response = self.session.get(f'{self.base_url}/Observation', params=params)
            response.raise_for_status()
            return response.json()
        except requests.RequestException as e:
            print(f"Error querying observations: {e}")
            return {'entry': []}


class FHIRNLPService:
    """Main service combining NLP and FHIR"""

    def __init__(self):
        self.nlp = NLPProcessor()
        self.fhir = FHIRClient()

    def query(self, natural_language_query: str) -> Dict:
        """Process natural language query and return FHIR results"""
        parsed = self.nlp.parse(natural_language_query)

        patient_bundle = self.fhir.search_patients(parsed)
        patients = patient_bundle.get('entry', [])
        patient_ids = [p['resource']['id'] for p in patients if 'id' in p.get('resource', {})]

        observations = []
        if parsed.observations and patient_ids:
            observation_bundle = self.fhir.search_observations(patient_ids, parsed.observations)
            observations = observation_bundle.get('entry', [])

        return {
            'query': natural_language_query,
            'parsed': {
                'conditions': parsed.conditions,
                'negated_conditions': parsed.negated_conditions,
                'observations': parsed.observations,
                'age_range': parsed.age_range,
                'gender': parsed.gender
            },
            'results': {
                'patient_count': len(patients),
                'observation_count': len(observations),
                'patients': [self._format_patient(p['resource']) for p in patients],
                'conditions': [],
                'observations': [self._format_observation(o['resource']) for o in observations]
            }
        }

    def _format_patient(self, patient: Dict) -> Dict:
        name = "Unknown"
        if patient.get('name'):
            name_parts = []
            first_name = patient['name'][0]
            if first_name.get('given'): name_parts.extend(first_name['given'])
            if first_name.get('family'): name_parts.append(first_name['family'])
            name = ' '.join(name_parts)

        age = None
        if patient.get('birthDate'):
            try:
                birth_date = datetime.strptime(patient['birthDate'], '%Y-%m-%d')
                age = int((datetime.now() - birth_date).days / 365.25)
            except ValueError:
                pass

        return {
            'id': patient.get('id'), 'name': name, 'gender': patient.get('gender'),
            'age': age, 'birthDate': patient.get('birthDate')
        }

    def _format_observation(self, observation: Dict) -> Dict:
        code_text = "Unknown observation"
        if observation.get('code', {}).get('coding'):
            coding = observation['code']['coding'][0]
            code_text = coding.get('display', coding.get('code', 'Unknown'))

        value = "Unknown"
        if observation.get('valueQuantity'):
            qty = observation['valueQuantity']
            value = f"{qty.get('value', 'N/A')} {qty.get('unit', '')}"
        elif observation.get('valueString'):
            value = observation['valueString']
        elif observation.get('valueCodeableConcept'):
            cc = observation['valueCodeableConcept']
            if cc.get('coding'): value = cc['coding'][0].get('display', 'N/A')

        return {
            'id': observation.get('id'),
            'patient_id': observation.get('subject', {}).get('reference', '').replace('Patient/', ''),
            'observation': code_text, 'value': value, 'status': observation.get('status'),
            'effective_date': observation.get('effectiveDateTime', observation.get('effectivePeriod', {}).get('start'))
        }
