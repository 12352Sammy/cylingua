"""
Cylingua - Cybersecurity Language Translator
A web app that translates cybersecurity jargon into plain English for non-technical staff.
"""

import os
import json
import re
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables from .env file
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configure Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if not GEMINI_API_KEY or GEMINI_API_KEY == 'your_gemini_api_key_here':
    print("WARNING: Please set your Gemini API key in .env file")
else:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-2.0-flash')

# System instruction for Gemini AI
SYSTEM_INSTRUCTION = """You are Cylingua, an AI that translates complex cybersecurity language into simple, clear English for non-technical employees. Always avoid jargon in your responses. Be concise and practical."""


def get_gemini_response(prompt):
    """
    Helper function to get response from Gemini API with error handling.
    Returns the response text or an error message.
    """
    try:
        if not GEMINI_API_KEY or GEMINI_API_KEY == 'your_gemini_api_key_here':
            return None, "API key not configured. Please set GEMINI_API_KEY in .env file."
        
        response = model.generate_content(prompt)
        return response.text, None
    except Exception as e:
        return None, f"Error calling Gemini API: {str(e)}"


# ==================== ROUTES ====================

@app.route('/')
def index():
    """
    Landing page route.
    Renders the main index.html template with hero section and feature cards.
    """
    return render_template('index.html')


@app.route('/translator')
def translator():
    """
    Jargon translator page route.
    Renders the translator.html template where users can search cybersecurity terms.
    """
    return render_template('translator.html')


@app.route('/api/translate-term', methods=['POST'])
def translate_term():
    """
    API endpoint to translate a cybersecurity term.
    Accepts JSON: { "term": "phishing" }
    Returns JSON with:
    - definition: plain English definition (1-2 sentences)
    - analogy: real-world analogy
    - severity: Low/Medium/High/Critical
    - action: what employee should do
    """
    data = request.get_json()
    
    if not data or 'term' not in data:
        return jsonify({'error': 'No term provided'}), 400
    
    term = data['term'].strip()
    
    if not term:
        return jsonify({'error': 'Term cannot be empty'}), 400
    
    # Construct prompt for Gemini
    prompt = f"""{SYSTEM_INSTRUCTION}

Translate the cybersecurity term "{term}" into simple English. Provide the following information in a structured format:

1. DEFINITION: A simple 1-2 sentence definition with no jargon
2. ANALOGY: A real-world analogy that a non-technical person can relate to
3. SEVERITY: Rate as Low, Medium, High, or Critical
4. ACTION: What should an employee do if they encounter this?

Format your response exactly like this:
DEFINITION: [your definition here]
ANALOGY: [your analogy here]
SEVERITY: [Low/Medium/High/Critical]
ACTION: [action steps here]"""

    response_text, error = get_gemini_response(prompt)
    
    if error:
        return jsonify({'error': error}), 500
    
    # Parse the structured response
    try:
        result = {
            'definition': '',
            'analogy': '',
            'severity': 'Medium',
            'action': ''
        }
        
        # Extract each section using regex
        def_match = re.search(r'DEFINITION:\s*(.+?)(?=ANALOGY:|$)', response_text, re.DOTALL | re.IGNORECASE)
        analogy_match = re.search(r'ANALOGY:\s*(.+?)(?=SEVERITY:|$)', response_text, re.DOTALL | re.IGNORECASE)
        severity_match = re.search(r'SEVERITY:\s*(Low|Medium|High|Critical)', response_text, re.IGNORECASE)
        action_match = re.search(r'ACTION:\s*(.+?)$', response_text, re.DOTALL | re.IGNORECASE)
        
        if def_match:
            result['definition'] = def_match.group(1).strip()
        if analogy_match:
            result['analogy'] = analogy_match.group(1).strip()
        if severity_match:
            result['severity'] = severity_match.group(1).strip()
        if action_match:
            result['action'] = action_match.group(1).strip()
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': f'Error parsing response: {str(e)}'}), 500


@app.route('/incident')
def incident():
    """
    Incident report translator page route.
    Renders the incident.html template where users can paste technical incident reports.
    """
    return render_template('incident.html')


@app.route('/api/translate-incident', methods=['POST'])
def translate_incident():
    """
    API endpoint to translate a technical incident report.
    Accepts JSON: { "report": "technical incident report text..." }
    Returns JSON with:
    - summary: what happened in simple terms
    - impact: business impact
    - actions: 2-3 clear action steps with owners
    - urgency: recommended urgency level
    """
    data = request.get_json()
    
    if not data or 'report' not in data:
        return jsonify({'error': 'No report provided'}), 400
    
    report = data['report'].strip()
    
    if not report:
        return jsonify({'error': 'Report cannot be empty'}), 400
    
    # Construct prompt for Gemini
    prompt = f"""{SYSTEM_INSTRUCTION}

Rewrite the following technical security incident report as a plain English summary for non-technical employees:

{report}

Provide the following information in a structured format:

1. SUMMARY: Explain what happened in simple terms (2-3 sentences)
2. IMPACT: State the business impact (e.g., "customer data may be at risk")
3. ACTIONS: List 2-3 clear action steps with owners (e.g., "IT team should...", "HR should...")
4. URGENCY: Rate the recommended urgency level (Low/Medium/High/Critical)

Format your response exactly like this:
SUMMARY: [simple explanation here]
IMPACT: [business impact here]
ACTIONS: [action steps with owners here]
URGENCY: [Low/Medium/High/Critical]"""

    response_text, error = get_gemini_response(prompt)
    
    if error:
        return jsonify({'error': error}), 500
    
    # Parse the structured response
    try:
        result = {
            'summary': '',
            'impact': '',
            'actions': '',
            'urgency': 'Medium'
        }
        
        # Extract each section using regex
        summary_match = re.search(r'SUMMARY:\s*(.+?)(?=IMPACT:|$)', response_text, re.DOTALL | re.IGNORECASE)
        impact_match = re.search(r'IMPACT:\s*(.+?)(?=ACTIONS:|$)', response_text, re.DOTALL | re.IGNORECASE)
        actions_match = re.search(r'ACTIONS:\s*(.+?)(?=URGENCY:|$)', response_text, re.DOTALL | re.IGNORECASE)
        urgency_match = re.search(r'URGENCY:\s*(Low|Medium|High|Critical)', response_text, re.IGNORECASE)
        
        if summary_match:
            result['summary'] = summary_match.group(1).strip()
        if impact_match:
            result['impact'] = impact_match.group(1).strip()
        if actions_match:
            result['actions'] = actions_match.group(1).strip()
        if urgency_match:
            result['urgency'] = urgency_match.group(1).strip()
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': f'Error parsing response: {str(e)}'}), 500


@app.route('/quiz')
def quiz():
    """
    Phishing awareness quiz page route.
    Renders the quiz.html template where users can take a cybersecurity quiz.
    """
    return render_template('quiz.html')


@app.route('/api/generate-quiz', methods=['POST'])
def generate_quiz():
    """
    API endpoint to generate 5 multiple-choice quiz questions.
    Returns JSON array of 5 question objects, each with:
    - question: the question text
    - options: array of 4 answer options (A, B, C, D)
    - correct_answer: index of correct answer (0-3)
    - explanation: explanation of the correct answer
    """
    prompt = f"""{SYSTEM_INSTRUCTION}

Generate 5 multiple-choice questions about recognizing phishing emails, suspicious links, and social engineering for non-technical employees.

Each question must have exactly 4 options labeled A, B, C, and D.

Return ONLY a valid JSON array with exactly 5 objects. Each object must have these exact fields:
- "question": string with the question
- "options": array of 4 strings (the 4 answer choices)
- "correct_answer": integer (0, 1, 2, or 3) indicating which option is correct
- "explanation": string explaining why the correct answer is right

Example format:
[
  {{
    "question": "What is phishing?",
    "options": ["A) A type of fishing", "B) Fake emails to steal information", "C) A computer virus", "D) A security software"],
    "correct_answer": 1,
    "explanation": "Phishing is when attackers send fake emails pretending to be legitimate to steal passwords or information."
  }}
]

Return ONLY the JSON array, no other text or explanation."""

    response_text, error = get_gemini_response(prompt)
    
    if error:
        return jsonify({'error': error}), 500
    
    # Try to extract JSON from the response
    try:
        # Remove any markdown code blocks if present
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', response_text)
        if json_match:
            json_str = json_match.group(1)
        else:
            json_str = response_text
        
        # Try to find JSON array in the text
        json_match = re.search(r'\[[\s\S]*\]', json_str)
        if json_match:
            json_str = json_match.group(0)
        
        questions = json.loads(json_str)
        
        # Validate the structure
        if not isinstance(questions, list) or len(questions) != 5:
            raise ValueError("Expected array of 5 questions")
        
        for q in questions:
            if not all(key in q for key in ['question', 'options', 'correct_answer', 'explanation']):
                raise ValueError("Missing required fields in question")
            if len(q['options']) != 4:
                raise ValueError("Each question must have 4 options")
            if q['correct_answer'] not in [0, 1, 2, 3]:
                raise ValueError("correct_answer must be 0-3")
        
        return jsonify({'questions': questions})
    
    except json.JSONDecodeError as e:
        return jsonify({'error': f'Invalid JSON response from AI: {str(e)}'}), 500
    except Exception as e:
        return jsonify({'error': f'Error parsing quiz: {str(e)}'}), 500


@app.route('/api/check-quiz', methods=['POST'])
def check_quiz():
    """
    API endpoint to check quiz answers.
    Accepts JSON: { "answers": [1, 3, 0, 2, 1], "questions": [...] }
    Returns JSON with:
    - score: number of correct answers
    - total: total questions (5)
    - results: array of result objects with question, user_answer, correct_answer, is_correct, explanation
    """
    data = request.get_json()
    
    if not data or 'answers' not in data or 'questions' not in data:
        return jsonify({'error': 'Missing answers or questions'}), 400
    
    answers = data['answers']
    questions = data['questions']
    
    if len(answers) != len(questions):
        return jsonify({'error': 'Answers and questions count mismatch'}), 400
    
    results = []
    score = 0
    
    for i, question in enumerate(questions):
        user_answer = answers[i]
        correct_answer = question['correct_answer']
        is_correct = user_answer == correct_answer
        
        if is_correct:
            score += 1
        
        results.append({
            'question': question['question'],
            'user_answer': user_answer,
            'correct_answer': correct_answer,
            'is_correct': is_correct,
            'explanation': question['explanation'],
            'options': question['options']
        })
    
    return jsonify({
        'score': score,
        'total': len(questions),
        'results': results
    })


# ==================== MAIN ====================

if __name__ == '__main__':
    # Run Flask app in debug mode for development
    app.run(debug=True, host='0.0.0.0', port=5000)