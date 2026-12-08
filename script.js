/* ==========================
   REP SYNC FITNESS TRACKER
========================== */

/* ==========================
   GET HTML ELEMENTS
========================== */

const workoutForm = document.getElementById('workoutForm')
const goalForm = document.getElementById('goalForm')

const exerciseName = document.getElementById('exerciseName')
const workoutDate = document.getElementById('workoutDate')
const duration = document.getElementById('duration')
const dailyGoal = document.getElementById('dailyGoal')

const workoutList = document.getElementById('workoutList')

/* ==========================
   LOAD DATA
========================== */

let workouts = JSON.parse(localStorage.getItem('repSyncWorkouts')) || []

let goals = JSON.parse(localStorage.getItem('repSyncGoals')) || {}

/* ==========================
   SAVE DATA
========================== */

function saveData () {
  localStorage.setItem('repSyncWorkouts', JSON.stringify(workouts))

  localStorage.setItem('repSyncGoals', JSON.stringify(goals))
}

/* ==========================
   DATE FUNCTIONS
========================== */

function getToday () {
  const today = new Date()

  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// SET DEFAULT DATE
workoutDate.value = getToday()

// GET DAILY GOAL
function getSelectedGoal () {
  return goals[workoutDate.value] || 60
}

/* ==========================
   FORMAT DURATION
========================== */

function formatDuration (minutes) {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) {
    return minutes + ' min'
  }

  if (remainingMinutes === 0) {
    return hours + ' hr'
  }

  return hours + ' hr ' + remainingMinutes + ' min'
}

/* ==========================
   ADD WORKOUT
========================== */

workoutForm.addEventListener('submit', function (event) {
  event.preventDefault()

  const name = exerciseName.value.trim()
  const date = workoutDate.value
  const time = Number(duration.value)

  if (!name || !date || !Number.isInteger(time) || time <= 0) {
    alert('Please enter valid workout details.')
    return
  }

  const workout = {
    id: Date.now(),

    name: name,

    date: date,

    duration: time
  }

  workouts.push(workout)

  saveData()

  workoutForm.reset()

  workoutDate.value = date

  updateDashboard()

  alert('Workout recorded successfully!')
})

/* ==========================
   SET DAILY GOAL
========================== */

goalForm.addEventListener('submit', function (event) {
  event.preventDefault()

  const goal = Number(dailyGoal.value)

  if (!Number.isInteger(goal) || goal <= 0) {
    alert('Please enter a valid daily goal.')
    return
  }

  goals[workoutDate.value] = goal

  saveData()

  updateDashboard()

  alert('Daily goal saved successfully!')
})

/* ==========================
   CHANGE SELECTED DATE
========================== */

workoutDate.addEventListener('change', function () {
  updateDashboard()
})

/* ==========================
   DELETE WORKOUT
========================== */

function deleteWorkout (id) {
  const confirmDelete = confirm('Are you sure you want to delete this workout?')

  if (confirmDelete) {
    workouts = workouts.filter(function (workout) {
      return workout.id !== id
    })

    saveData()

    updateDashboard()
  }
}

/* ==========================
   UPDATE DASHBOARD
========================== */

function updateDashboard () {
  const selectedDate = workoutDate.value

  // GET SELECTED DATE WORKOUTS
  const todayWorkouts = workouts.filter(function (workout) {
    return workout.date === selectedDate
  })

  // CALCULATE TOTAL DURATION
  const totalMinutes = todayWorkouts.reduce(function (total, workout) {
    return total + workout.duration
  }, 0)

  // GET DAILY GOAL
  const goal = getSelectedGoal()

  // CALCULATE PROGRESS
  const percentage = Math.round((totalMinutes / goal) * 100)

  // UPDATE STATISTICS
  document.getElementById('totalTime').textContent =
    formatDuration(totalMinutes)

  document.getElementById('totalExercises').textContent = todayWorkouts.length

  document.getElementById('goalDisplay').textContent = formatDuration(goal)

  document.getElementById('progressText').textContent = percentage + '%'

  // UPDATE GOAL INPUT
  dailyGoal.value = goal

  // UPDATE PROGRESS BAR
  document.getElementById('progressFill').style.width =
    Math.min(percentage, 100) + '%'

  // UPDATE PROGRESS TEXT
  document.getElementById('progressLabel').textContent =
    totalMinutes + ' / ' + goal + ' min'

  // UPDATE GOAL MESSAGE
  const message = document.getElementById('goalMessage')

  if (totalMinutes >= goal) {
    message.textContent = 'Congratulations! Daily goal completed!'
  } else if (totalMinutes > 0) {
    message.textContent =
      'Great work! ' + (goal - totalMinutes) + ' minutes remaining.'
  } else {
    message.textContent = 'Start your workout to make progress!'
  }

  // UPDATE HISTORY
  displayWorkouts()
}

/* ==========================
   DISPLAY WORKOUT HISTORY
========================== */

function displayWorkouts () {
  workoutList.innerHTML = ''

  // SORT NEWEST FIRST
  const sortedWorkouts = [...workouts].sort(function (a, b) {
    return b.date.localeCompare(a.date) || b.id - a.id
  })

  // UPDATE HISTORY COUNT
  document.getElementById('historyCount').textContent =
    sortedWorkouts.length + ' Workouts'

  // CHECK EMPTY HISTORY
  if (sortedWorkouts.length === 0) {
    workoutList.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    No workouts recorded yet.
                </td>
            </tr>
        `

    return
  }

  // DISPLAY EACH WORKOUT
  sortedWorkouts.forEach(function (workout) {
    const row = document.createElement('tr')

    const nameCell = document.createElement('td')
    nameCell.textContent = workout.name

    const dateCell = document.createElement('td')

    dateCell.textContent = new Date(
      workout.date + 'T00:00:00'
    ).toLocaleDateString()

    const durationCell = document.createElement('td')

    durationCell.textContent = formatDuration(workout.duration)

    const actionCell = document.createElement('td')

    const deleteButton = document.createElement('button')

    deleteButton.textContent = 'Delete'

    deleteButton.className = 'delete-btn'

    deleteButton.addEventListener('click', function () {
      deleteWorkout(workout.id)
    })

    actionCell.appendChild(deleteButton)

    row.appendChild(nameCell)
    row.appendChild(dateCell)
    row.appendChild(durationCell)
    row.appendChild(actionCell)

    workoutList.appendChild(row)
  })
}

/* ==========================
   EXERCISE LIBRARY DATA
========================== */

const exercises = {
  strength: [
    {
      name: 'Push-ups',
      description: 'Build your chest, shoulders and triceps.'
    },

    {
      name: 'Bench Press',
      description: 'Develop chest strength and upper body muscles.'
    },

    {
      name: 'Squats',
      description: 'Strengthen your legs and lower body.'
    },

    {
      name: 'Bicep Curls',
      description: 'Build and strengthen your biceps.'
    },

    {
      name: 'Pull-ups',
      description: 'Improve your back and arm strength.'
    },

    {
      name: 'Shoulder Press',
      description: 'Develop your shoulder muscles and strength.'
    }
  ],

  cardio: [
    {
      name: 'Running',
      description: 'Improve cardiovascular fitness and endurance.'
    },

    {
      name: 'Cycling',
      description: 'Build stamina and strengthen your legs.'
    },

    {
      name: 'Jump Rope',
      description: 'Improve coordination and cardiovascular fitness.'
    },

    {
      name: 'Walking',
      description: 'Stay active with a simple daily activity.'
    },

    {
      name: 'Swimming',
      description: 'Train your entire body and improve endurance.'
    },

    {
      name: 'Treadmill',
      description: 'Improve your cardiovascular fitness indoors.'
    }
  ],

  flexibility: [
    {
      name: 'Full Body Stretching',
      description: 'Stretch your entire body and improve mobility.'
    },

    {
      name: 'Yoga',
      description: 'Improve balance, flexibility and relaxation.'
    },

    {
      name: 'Lunges',
      description: 'Improve lower body mobility and flexibility.'
    },

    {
      name: 'Hamstring Stretch',
      description: 'Stretch the muscles at the back of your thighs.'
    },

    {
      name: 'Shoulder Stretch',
      description: 'Improve shoulder mobility and flexibility.'
    },

    {
      name: 'Cobra Stretch',
      description: 'Stretch your abdomen and improve spinal mobility.'
    }
  ]
}

/* ==========================
   CATEGORY SELECTION
========================== */

const workoutCards = document.querySelectorAll('.workout-card')

const exerciseLibrary = document.getElementById('exerciseLibrary')

const exerciseGrid = document.getElementById('exerciseGrid')

const exerciseTitle = document.getElementById('exerciseTitle')

const exerciseDescription = document.getElementById('exerciseDescription')

const backBtn = document.getElementById('backBtn')

/* ==========================
   OPEN EXERCISES
========================== */

function openExercises (category) {
  const selectedExercises = exercises[category]

  if (!selectedExercises) return

  // CATEGORY TITLES
  const titles = {
    strength: 'STRENGTH EXERCISES',

    cardio: 'CARDIO EXERCISES',

    flexibility: 'FLEXIBILITY EXERCISES'
  }

  // CATEGORY DESCRIPTIONS
  const descriptions = {
    strength: 'Choose an exercise to build your strength.',

    cardio: 'Choose an activity to improve your endurance.',

    flexibility: 'Choose an exercise to improve your flexibility.'
  }

  // UPDATE HEADING
  exerciseTitle.textContent = titles[category]

  exerciseDescription.textContent = descriptions[category]

  // CLEAR OLD EXERCISES
  exerciseGrid.innerHTML = ''

  // DISPLAY EXERCISE CARDS
  selectedExercises.forEach(function (exercise, index) {
    const card = document.createElement('div')

    card.className = 'exercise-card'

    // EXERCISE NUMBER
    const number = document.createElement('span')

    number.className = 'exercise-number'

    number.textContent = 'EXERCISE ' + String(index + 1).padStart(2, '0')

    // EXERCISE NAME
    const name = document.createElement('h3')

    name.textContent = exercise.name

    // EXERCISE DESCRIPTION
    const description = document.createElement('p')

    description.textContent = exercise.description

    // RECORD BUTTON
    const button = document.createElement('button')

    button.className = 'primary-btn'

    button.textContent = 'Record Workout ↗'

    // FILL WORKOUT FORM
    button.addEventListener('click', function () {
      exerciseName.value = exercise.name

      workoutDate.value = getToday()

      document.getElementById('tracker').scrollIntoView({
        behavior: 'smooth'
      })

      exerciseName.focus()
    })

    // ADD ELEMENTS TO CARD
    card.appendChild(number)

    card.appendChild(name)

    card.appendChild(description)

    card.appendChild(button)

    // ADD CARD TO GRID
    exerciseGrid.appendChild(card)
  })

  // SHOW EXERCISE LIBRARY
  exerciseLibrary.hidden = false

  // SCROLL TO EXERCISES
  exerciseLibrary.scrollIntoView({
    behavior: 'smooth'
  })
}

/* ==========================
   WORKOUT CARD CLICK EVENTS
========================== */

workoutCards.forEach(function (card) {
  card.addEventListener('click', function () {
    openExercises(card.dataset.category)
  })

  // KEYBOARD ACCESSIBILITY
  card.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()

      openExercises(card.dataset.category)
    }
  })
})

/* ==========================
   BACK TO CATEGORIES
========================== */

backBtn.addEventListener('click', function () {
  exerciseLibrary.hidden = true

  document.getElementById('workouts').scrollIntoView({
    behavior: 'smooth'
  })
})

/* ==========================
   MOBILE NAVIGATION
========================== */

const menuBtn = document.getElementById('menuBtn')

const navLinks = document.getElementById('navLinks')

menuBtn.addEventListener('click', function () {
  navLinks.classList.toggle('active')

  if (navLinks.classList.contains('active')) {
    menuBtn.textContent = '✕'
  } else {
    menuBtn.textContent = '☰'
  }
})

/* CLOSE MENU AFTER CLICKING LINK */

document.querySelectorAll('.nav-links a').forEach(function (link) {
  link.addEventListener('click', function () {
    navLinks.classList.remove('active')

    menuBtn.textContent = '☰'
  })
})

/* ==========================
   CURRENT YEAR
========================== */

document.getElementById('year').textContent = new Date().getFullYear()

/* ==========================
   INITIAL DASHBOARD LOAD
========================== */

updateDashboard()
