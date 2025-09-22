let currentScenario = 0
const totalScenarios = 5

// Initialize falling leaves animation
function createFallingLeaves() {
  const leafCount = 15

  for (let i = 0; i < leafCount; i++) {
    setTimeout(() => {
      createLeaf()
    }, i * 2000) // Stagger leaf creation
  }

  // Continue creating leaves
  setInterval(() => {
    if (Math.random() > 0.7) {
      // 30% chance every interval
      createLeaf()
    }
  }, 3000)
}

function createLeaf() {
  const leaf = document.createElement("div")
  leaf.className = "leaf"

  // Random horizontal position
  leaf.style.left = Math.random() * 100 + "vw"

  // Random animation duration
  const duration = 8 + Math.random() * 8 // 8-16 seconds
  leaf.style.animationDuration = duration + "s"

  // Random delay
  leaf.style.animationDelay = Math.random() * 2 + "s"

  // Random size variation
  const size = 15 + Math.random() * 10 // 15-25px
  leaf.style.width = size + "px"
  leaf.style.height = size + "px"

  document.body.appendChild(leaf)

  // Remove leaf after animation
  setTimeout(
    () => {
      if (leaf.parentNode) {
        leaf.parentNode.removeChild(leaf)
      }
    },
    (duration + 2) * 1000,
  )
}

function toggleContrast() {
  document.body.classList.toggle("high-contrast")

  // Add a subtle animation to the toggle
  const button = document.querySelector(".contrast-toggle")
  button.style.transform = "scale(0.95)"
  setTimeout(() => {
    button.style.transform = ""
  }, 150)
}

function updateProgressBar(scenarioNum) {
  const progressBar = document.querySelector(`#scenario${scenarioNum} .progress-bar`)
  if (progressBar) {
    const percentage = (scenarioNum / totalScenarios) * 100
    setTimeout(() => {
      progressBar.style.width = percentage + "%"
    }, 300)
  }
}

// Video control functions
function toggleVideo(scenarioId) {
  const video = document.querySelector(`#${scenarioId} .character-video`)
  const button = document.querySelector(`#${scenarioId} .video-play-pause`)
  const playIcon = button.querySelector(".play-icon")

  if (video.paused) {
    video.play()
    playIcon.textContent = "⏸️"
    button.title = "Pause Animation"
  } else {
    video.pause()
    playIcon.textContent = "▶️"
    button.title = "Play Animation"
  }
}

function pauseAllVideos() {
  const videos = document.querySelectorAll(".character-video")
  videos.forEach((video) => {
    video.pause()
  })

  // Update all play buttons
  const buttons = document.querySelectorAll(".video-play-pause")
  buttons.forEach((button) => {
    const playIcon = button.querySelector(".play-icon")
    playIcon.textContent = "▶️"
    button.title = "Play Animation"
  })
}

function playCurrentScenarioVideo() {
  if (currentScenario > 0) {
    const video = document.querySelector(`#scenario${currentScenario} .character-video`)
    const button = document.querySelector(`#scenario${currentScenario} .video-play-pause`)
    const playIcon = button.querySelector(".play-icon")

    if (video) {
      video.play()
      playIcon.textContent = "⏸️"
      button.title = "Pause Animation"
    }
  }
}

// Update the showScene function to include video management:
function showScene(sceneId) {
  // Pause all videos when switching scenes
  pauseAllVideos()

  // Hide all scenes with fade out
  document.querySelectorAll(".scene").forEach((scene) => {
    if (scene.classList.contains("active")) {
      scene.style.opacity = "0"
      scene.style.transform = "translateY(-20px)"

      setTimeout(() => {
        scene.classList.remove("active")
      }, 300)
    }
  })

  // Show target scene with fade in
  setTimeout(() => {
    const targetScene = document.getElementById(sceneId)
    targetScene.classList.add("active")

    // Trigger reflow
    targetScene.offsetHeight

    targetScene.style.opacity = "1"
    targetScene.style.transform = "translateY(0)"

    // Update progress bar if it's a scenario
    const scenarioMatch = sceneId.match(/scenario(\d+)/)
    if (scenarioMatch) {
      updateProgressBar(Number.parseInt(scenarioMatch[1]))
      // Auto-play video for the new scenario after a short delay
      setTimeout(() => {
        playCurrentScenarioVideo()
      }, 500)
    }
  }, 300)
}

function startSimulation() {
  currentScenario = 1

  // Add button loading state
  const button = event.target
  const originalText = button.textContent
  button.innerHTML = '<span class="loading"></span> Starting...'
  button.disabled = true

  setTimeout(() => {
    showScene("scenario1")
    button.textContent = originalText
    button.disabled = false
  }, 1000)
}

function showReflection(scenarioNum) {
  const scenario = document.getElementById(`scenario${scenarioNum}`)
  const storyView = scenario.querySelector(".story-view")
  const reflectionView = scenario.querySelector(".reflection-view")

  // Pause video when going to reflection
  const video = scenario.querySelector(".character-video")
  if (video) {
    video.pause()
    const button = scenario.querySelector(".video-play-pause")
    const playIcon = button.querySelector(".play-icon")
    playIcon.textContent = "▶️"
    button.title = "Play Animation"
  }

  // Animate transition
  storyView.style.opacity = "0"
  storyView.style.transform = "translateX(-30px)"

  setTimeout(() => {
    storyView.classList.add("hidden")
    reflectionView.classList.remove("hidden")

    // Trigger reflow
    reflectionView.offsetHeight

    reflectionView.style.opacity = "1"
    reflectionView.style.transform = "translateX(0)"
  }, 300)
}

function showStory(scenarioNum) {
  const scenario = document.getElementById(`scenario${scenarioNum}`)
  const storyView = scenario.querySelector(".story-view")
  const reflectionView = scenario.querySelector(".reflection-view")

  // Animate transition
  reflectionView.style.opacity = "0"
  reflectionView.style.transform = "translateX(30px)"

  setTimeout(() => {
    reflectionView.classList.add("hidden")
    storyView.classList.remove("hidden")

    // Trigger reflow
    storyView.offsetHeight

    storyView.style.opacity = "1"
    storyView.style.transform = "translateX(0)"

    // Resume video playback
    setTimeout(() => {
      const video = scenario.querySelector(".character-video")
      if (video) {
        video.play()
        const button = scenario.querySelector(".video-play-pause")
        const playIcon = button.querySelector(".play-icon")
        playIcon.textContent = "⏸️"
        button.title = "Pause Animation"
      }
    }, 300)
  }, 300)
}

function submitReflection(scenarioNum) {
  // Get reflection answers
  const q1 = document.getElementById(`q${scenarioNum}_1`).value
  const q2 = document.getElementById(`q${scenarioNum}_2`).value

  // Validate input
  if (!q1.trim() || !q2.trim()) {
    showCustomMessage(
      "Please Complete All Reflections",
      "Both reflection questions need to be answered before continuing.",
      null,
      "⚠️",
    )
    return
  }

  // Add button loading state
  const button = event.target
  const originalText = button.textContent
  button.innerHTML = '<span class="loading"></span> Submitting...'
  button.disabled = true

  // Simulate processing time
  setTimeout(() => {
    // For now, just log to console (could be enhanced to save data)
    console.log(`Scenario ${scenarioNum} Reflections:`)
    console.log(`Question 1: ${q1}`)
    console.log(`Question 2: ${q2}`)

    // Show custom message instead of alert
    showCustomMessage(
      `Scenario ${scenarioNum} Complete!`,
      "Thank you for your thoughtful reflections. Your insights help build empathy and understanding.",
      () => {
        // Move to next scenario or completion after message is dismissed
        if (scenarioNum < totalScenarios) {
          currentScenario = scenarioNum + 1
          showScene(`scenario${currentScenario}`)
        } else {
          showScene("completion")
        }
      },
    )

    button.textContent = originalText
    button.disabled = false
  }, 1500)
}

function showCustomMessage(title, message, callback = null, icon = null) {
  const overlay = document.getElementById("messageOverlay")
  const titleElement = document.getElementById("messageTitle")
  const textElement = document.getElementById("messageText")
  const iconElement = document.getElementById("messageIcon")

  // Set content
  titleElement.textContent = title
  textElement.textContent = message

  // Set icon
  if (icon) {
    iconElement.textContent = icon
  } else {
    // Random celebration icon
    const icons = ["✨", "🎉", "🌟", "💫", "🎊", "⭐", "🎈", "🌈"]
    iconElement.textContent = icons[Math.floor(Math.random() * icons.length)]
  }

  // Store callback for when message is dismissed
  overlay.dataset.callback = callback ? "true" : "false"
  if (callback) {
    window.messageCallback = callback
  }

  // Show message with animation
  overlay.classList.add("show")

  // Add celebration particles
  if (!icon) {
    // Only show particles for success messages
    createCelebrationParticles()
  }

  // Auto-hide after 4 seconds if no user interaction
  setTimeout(() => {
    if (overlay.classList.contains("show")) {
      hideCustomMessage()
    }
  }, 6000)
}

function hideCustomMessage() {
  const overlay = document.getElementById("messageOverlay")
  overlay.classList.remove("show")

  // Execute callback if exists
  if (overlay.dataset.callback === "true" && window.messageCallback) {
    setTimeout(() => {
      window.messageCallback()
      window.messageCallback = null
    }, 400)
  }
}

function createCelebrationParticles() {
  const messageBox = document.querySelector(".message-box")
  const particleCount = 20

  for (let i = 0; i < particleCount; i++) {
    setTimeout(() => {
      const particle = document.createElement("div")
      particle.className = "celebration-particle"

      // Random position around the message box
      const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5
      const radius = 120 + Math.random() * 40
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius

      particle.style.left = `calc(50% + ${x}px)`
      particle.style.top = `calc(50% + ${y}px)`

      // Random colors
      const colors = ["#ffd700", "#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4", "#feca57", "#ff9ff3", "#54a0ff"]
      particle.style.background = colors[Math.floor(Math.random() * colors.length)]

      // Random size
      const size = 8 + Math.random() * 6
      particle.style.width = size + "px"
      particle.style.height = size + "px"

      messageBox.appendChild(particle)

      // Remove particle after animation
      setTimeout(() => {
        if (particle.parentNode) {
          particle.parentNode.removeChild(particle)
        }
      }, 2000)
    }, i * 100)
  }
}

// Close message when clicking outside
document.addEventListener("click", (e) => {
  const overlay = document.getElementById("messageOverlay")
  if (e.target === overlay) {
    hideCustomMessage()
  }
})

// Close message with Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const overlay = document.getElementById("messageOverlay")
    if (overlay.classList.contains("show")) {
      hideCustomMessage()
    }
  }
})

function restartSimulation() {
  // Add button loading state
  const button = event.target
  const originalText = button.textContent
  button.innerHTML = '<span class="loading"></span> Restarting...'
  button.disabled = true

  // Pause all videos
  pauseAllVideos()

  setTimeout(() => {
    // Clear all textarea values
    document.querySelectorAll("textarea").forEach((textarea) => {
      textarea.value = ""
      // Reset textarea height
      textarea.style.height = "auto"
    })

    // Reset all scenarios to story view
    for (let i = 1; i <= totalScenarios; i++) {
      showStory(i)
    }

    // Go back to landing
    currentScenario = 0
    showScene("landing")

    button.textContent = originalText
    button.disabled = false
  }, 1000)
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  // Initialize audio
  initializeAudio()

  // Start falling leaves animation
  createFallingLeaves()

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      // Allow users to go back to story view with Escape key
      if (currentScenario > 0) {
        showStory(currentScenario)
      }
    }

    // Space bar to toggle video playback
    if (e.key === " " && currentScenario > 0) {
      e.preventDefault()
      toggleVideo(`scenario${currentScenario}`)
    }
  })

  // Auto-resize textareas with smooth animation
  document.querySelectorAll("textarea").forEach((textarea) => {
    textarea.addEventListener("input", function () {
      this.style.height = "auto"
      this.style.height = this.scrollHeight + "px"
    })

    // Add focus animations
    textarea.addEventListener("focus", function () {
      this.style.transform = "scale(1.02)"
    })

    textarea.addEventListener("blur", function () {
      this.style.transform = "scale(1)"
    })
  })

  // Add hover effects to buttons
  document.querySelectorAll(".btn").forEach((button) => {
    button.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-3px)"
    })

    button.addEventListener("mouseleave", function () {
      this.style.transform = ""
    })
  })

  // Add parallax effect to character videos
  document.querySelectorAll(".character-video-container").forEach((container) => {
    container.addEventListener("mousemove", function (e) {
      const rect = this.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const centerX = rect.width / 2
      const centerY = rect.height / 2
      const rotateX = (y - centerY) / 20
      const rotateY = (centerX - x) / 20

      this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`
    })

    container.addEventListener("mouseleave", function () {
      this.style.transform = ""
    })
  })

  // Add parallax effect to character images
  document.querySelectorAll(".character-image").forEach((image) => {
    image.addEventListener("mousemove", function (e) {
      const rect = this.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const centerX = rect.width / 2
      const centerY = rect.height / 2
      const rotateX = (y - centerY) / 10
      const rotateY = (centerX - x) / 10

      this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`
    })

    image.addEventListener("mouseleave", function () {
      this.style.transform = ""
    })
  })
})

// Video error handling and fallback
function initializeVideoErrorHandling() {
  const videos = document.querySelectorAll(".character-video")

  videos.forEach((video, index) => {
    video.addEventListener("error", function () {
      console.log(`Video ${index + 1} failed to load, showing fallback image`)
      const fallback = this.querySelector(".video-fallback")
      const controls = this.parentNode.querySelector(".video-controls")

      if (fallback) {
        fallback.style.display = "block"
        this.style.display = "none"
        if (controls) {
          controls.style.display = "none"
        }
      }
    })

    video.addEventListener("loadeddata", () => {
      console.log(`Video ${index + 1} loaded successfully`)
    })
  })
}

// Add smooth scrolling for better UX
window.addEventListener("scroll", () => {
  const scrolled = window.pageYOffset
  const parallax = document.querySelector(".landing::before")
  if (parallax) {
    parallax.style.transform = `translateY(${scrolled * 0.5}px)`
  }
})

// Audio Management
let audioEnabled = false
let audioVolume = 0.3 // 30% volume by default

function initializeAudio() {
  const audio = document.getElementById("backgroundAudio")
  const volumeSlider = document.querySelector(".volume-slider")

  if (audio) {
    audio.volume = audioVolume

    // Try to play audio when user first interacts
    document.addEventListener(
      "click",
      function enableAudio() {
        if (!audioEnabled) {
          audio
            .play()
            .then(() => {
              audioEnabled = true
              updateAudioButton()
            })
            .catch((e) => {
              console.log("Audio autoplay prevented:", e)
            })

          // Remove this listener after first interaction
          document.removeEventListener("click", enableAudio)
        }
      },
      { once: true },
    )

    // Handle audio loading errors gracefully
    audio.addEventListener("error", () => {
      console.log("Background audio could not be loaded")
      document.querySelector(".audio-controls").style.display = "none"
    })

    // Fade in audio when it starts
    audio.addEventListener("play", () => {
      audio.volume = 0
      fadeAudioIn()
    })
  }
}

function toggleAudio() {
  const audio = document.getElementById("backgroundAudio")
  const button = document.querySelector(".audio-toggle")

  if (audioEnabled && !audio.paused) {
    // Fade out then pause
    fadeAudioOut(() => {
      audio.pause()
      audioEnabled = false
      updateAudioButton()
    })
  } else {
    // Play and fade in
    audio
      .play()
      .then(() => {
        audioEnabled = true
        updateAudioButton()
      })
      .catch((e) => {
        console.log("Could not play audio:", e)
      })
  }
}

function setVolume(value) {
  const audio = document.getElementById("backgroundAudio")
  audioVolume = value / 100
  if (audio) {
    audio.volume = audioVolume
  }
}

function updateAudioButton() {
  const button = document.querySelector(".audio-toggle")
  const audio = document.getElementById("backgroundAudio")

  if (audioEnabled && !audio.paused) {
    button.classList.remove("muted")
    button.title = "Mute Background Audio"
  } else {
    button.classList.add("muted")
    button.title = "Play Background Audio"
  }
}

function fadeAudioIn() {
  const audio = document.getElementById("backgroundAudio")
  const targetVolume = audioVolume
  const fadeStep = targetVolume / 20 // 20 steps

  const fadeInterval = setInterval(() => {
    if (audio.volume < targetVolume - fadeStep) {
      audio.volume += fadeStep
    } else {
      audio.volume = targetVolume
      clearInterval(fadeInterval)
    }
  }, 50)
}

function fadeAudioOut(callback) {
  const audio = document.getElementById("backgroundAudio")
  const fadeStep = audio.volume / 20 // 20 steps

  const fadeInterval = setInterval(() => {
    if (audio.volume > fadeStep) {
      audio.volume -= fadeStep
    } else {
      audio.volume = 0
      clearInterval(fadeInterval)
      if (callback) callback()
    }
  }, 50)
}
