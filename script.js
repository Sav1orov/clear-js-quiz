const API_URL = 'https://opentdb.com/api.php?amount=5&category=18&difficulty=medium&type=multiple';
const questionHTML = document.getElementById('question-text');
const checkBtn = document.getElementById('check-btn');
const nextBtn = document.getElementById('next-btn');
const quizCounter = document.querySelector('.quiz__counter');
const appSubtitle = document.getElementById('subtitle-section');
const quizResult = document.getElementById('result-section');
const correctCount = document.getElementById('correct-count');

const correctAnswerHTML = document.querySelector('.answer-option');

let questions = [];
let currentQuestionIndex = 0;
let arraysAmount = 0
let correctAnswers = 0;


checkBtn.addEventListener('click', checkAnswer);
nextBtn.addEventListener('click', nextQuestion);

document.getElementById('load-btn').onclick = resetQuiz;
document.getElementById('restart-btn').onclick = resetQuiz;


function resetQuiz() {
    quizResult.setAttribute('hidden', 'hidden');
    document.querySelector('.answer-option-true')?.classList.remove('answer-option-true');
    fetchData();
}

function fetchData() {
    console.log('Загрузка с сервера...');

    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Данные получены:', data);
            getDataParameters(data.results);
        })
        .catch(error => {
            console.error('Ошибка при получении данных: ', error);
        });

}

function decodeHTML(str){
    const div = document.createElement('div');
    div.innerHTML = str;
    return div.textContent;
}

function getDataParameters(data) {

    arraysAmount = data.length
    appSubtitle.textContent = `Ответь на ${arraysAmount} вопросов по теме «Computers»`;

    questions = data.map((raw) => {
        const allAnswers = [raw.correct_answer, ...raw.incorrect_answers];
        allAnswers.sort(() => Math.random() - 0.5);

        return {
            amount: arraysAmount,
            question: decodeHTML(raw.question),
            answers: allAnswers.map(answer => decodeHTML(answer)),
            correctAnswer: decodeHTML(raw.correct_answer),
        }

    })

    currentQuestionIndex = 0;
    renderQuestion();
}

function renderQuestion() {
    const currentQuestion = questions[currentQuestionIndex];  // Берём текущий вопрос

    questionHTML.textContent = currentQuestion.question;

    document.querySelectorAll('.answer-option').forEach((answerBlock,index) => {
        const textElement = answerBlock.querySelector('.answer-option__text');
        const inputElement = answerBlock.querySelector('input[name="answer"]')

        textElement.textContent = currentQuestion.answers[index]; // Получаем вопросы и отображаем их в HTML.
        inputElement.value = currentQuestion.answers[index]; // Получаем ипнут(его значение) по которому кликнул пользователь

        quizCounter.textContent = `Вопрос ${currentQuestionIndex + 1}/${arraysAmount}`
    })
        checkBtn.removeAttribute('disabled');
}

function checkAnswer(){
    const currentQuestion = questions[currentQuestionIndex];

    const selectedInput = document.querySelector('input[name="answer"]:checked');

    const correctAnswer = currentQuestion.correctAnswer

    const selectedValue = selectedInput.value;
    const isCorrect = selectedValue === correctAnswer;


    if (!isCorrect) {
        checkBtn.setAttribute('disabled', 'disabled');
        nextBtn.removeAttribute('disabled');
    } else {
        correctAnswers++;
        nextBtn.removeAttribute('disabled');

    }

    document.querySelector(`input[value="${correctAnswer}"]`)?.closest('.answer-option')
        .classList.add('answer-option-true');

    console.log('Правильно?', isCorrect);
    console.log('Выбран:', selectedValue, 'Нужно было:', correctAnswer);


}



function nextQuestion() {

    if(currentQuestionIndex === arraysAmount - 1){
        quizResult.removeAttribute('hidden');
        correctCount.innerHTML = correctAnswers;
        nextBtn.setAttribute('disabled', 'disabled');
    }

    currentQuestionIndex++;
    renderQuestion();
    document.querySelector('.answer-option-true')?.classList.remove('answer-option-true');
    nextBtn.setAttribute('disabled', 'disabled');
    correctAnswerHTML.classList.remove('answer-option-true');
}
