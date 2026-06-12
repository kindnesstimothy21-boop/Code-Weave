/**
 * ============================================================
 * KINDNESS TIMOTHY — Portfolio JavaScript
 * File: script.js
 * ============================================================
 *
 * HOW JAVASCRIPT WORKS (for beginners):
 * - JavaScript makes the page INTERACTIVE and DYNAMIC.
 * - HTML is the structure, CSS is the look, JS is the behavior.
 * - Example: When you click a button, JS handles what happens next.
 *
 * This file controls:
 * 1.  Loading Screen (fade out when page is ready)
 * 2.  Custom Cursor Glow (follows the mouse)
 * 3.  Navigation (scroll effects, mobile menu, active links)
 * 4.  Typing Animation (types/erases text in the hero section)
 * 5.  Scroll Reveal (elements animate in as you scroll down)
 * 6.  Skill Bar Animation (fills progress bars when visible)
 * 7.  Back to Top Button (appears after scrolling)
 * 8.  Contact Form (handles form submission)
 * 9.  Footer Year (auto-updates copyright year)
 * 10. Smooth Anchor Scrolling
 *
 * ============================================================
 */

/* ============================================================
   JAVASCRIPT CONCEPT: DOMContentLoaded
   
   "DOM" = Document Object Model = the browser's internal map
   of all HTML elements on the page.
   
   We wrap ALL our code inside this event listener.
   It means: "Wait until the browser has finished reading all the
   HTML, THEN run this JavaScript."
   
   Without this, JS might try to find elements that don't exist yet!
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {


  /* ----------------------------------------------------------
     1. LOADING SCREEN
     
     The loading div covers the whole page when it first opens.
     We wait 1.5 seconds, then "fade" it out by adding a CSS class.
     
     CSS handles the actual fade animation with:
     .loader.hidden { opacity: 0; visibility: hidden; }
  ---------------------------------------------------------- */
  const loader = document.getElementById('loader');

  // setTimeout = run this function after a delay (in milliseconds)
  // 1500 milliseconds = 1.5 seconds
  setTimeout(function () {
    if (loader) {
      loader.classList.add('hidden'); // Add .hidden → triggers CSS fade
    }
  }, 1500);


  /* ----------------------------------------------------------
     2. CUSTOM CURSOR GLOW
     
     A large, blurry circle that follows the mouse cursor.
     
     'mousemove' event fires constantly as the mouse moves.
     We read the X and Y position (e.clientX, e.clientY) and
     move the glow div to that position using CSS.
  ---------------------------------------------------------- */
  const cursorGlow = document.getElementById('cursorGlow');

  // Only run on desktop (no mouse on touchscreens)
  if (window.innerWidth > 768) {
    document.addEventListener('mousemove', function (e) {
      if (cursorGlow) {
        // e.clientX = horizontal mouse position in pixels from left edge
        // e.clientY = vertical mouse position in pixels from top edge
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
      }
    });
  } else {
    // Hide cursor glow on mobile/tablet (no mouse)
    if (cursorGlow) {
      cursorGlow.style.display = 'none';
    }
    // Restore normal cursor on touch devices
    document.body.style.cursor = 'auto';
  }


  /* ----------------------------------------------------------
     3. NAVIGATION
     
     Three things:
     a) Add background blur when scrolled past 50px
     b) Toggle mobile menu when hamburger is clicked
     c) Highlight the active nav link based on scroll position
  ---------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const navLinkItems = document.querySelectorAll('.nav-link');
  // querySelectorAll returns a LIST of ALL elements matching '.nav-link'

  /* --- a) Navbar scroll effect --- */
  function handleNavScroll() {
    // window.scrollY = how many pixels the user has scrolled down
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');    // Adds glass background
    } else {
      navbar.classList.remove('scrolled'); // Removes it at top of page
    }
  }

  /* --- b) Mobile hamburger toggle --- */
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      // Toggle = add class if not present, remove if present
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    // Close menu when a nav link is clicked (so page scrolls and menu closes)
    navLinkItems.forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  /* --- c) Active navigation highlighting ---
     
     Concept: IntersectionObserver watches for elements entering the viewport.
     When a section comes into view, we highlight the matching nav link.
     
     This is more efficient than checking scroll position every millisecond.
  */
  const sections = document.querySelectorAll('section[id]');
  // Gets all <section> elements that have an id attribute

  const navObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        // entry.isIntersecting = true when section is visible on screen
        if (entry.isIntersecting) {
          const sectionId = entry.target.id; // e.g. "about", "skills"

          // Remove .active from ALL links
          navLinkItems.forEach(function (link) {
            link.classList.remove('active');
          });

          // Add .active to the matching link
          // href="#about" matches section id="about"
          const activeLink = document.querySelector('.nav-link[href="#' + sectionId + '"]');
          if (activeLink) {
            activeLink.classList.add('active');
          }
        }
      });
    },
    {
      rootMargin: '-30% 0px -60% 0px',
      // This means: trigger when element is between 30% and 60% visible
      // Prevents flicker when sections overlap near viewport edges
    }
  );

  // Tell the observer to watch every section
  sections.forEach(function (section) {
    navObserver.observe(section);
  });


  /* ----------------------------------------------------------
     4. TYPING ANIMATION
     
     This creates the effect of someone typing job titles
     one character at a time, then erasing them.
     
     How it works:
     1. Pick a phrase from the array
     2. Add one character every 80ms (typeSpeed)
     3. When done, wait 2 seconds (waitTime), then erase
     4. Erase one character every 50ms (deleteSpeed)
     5. When fully erased, move to the next phrase
     6. Repeat forever
  ---------------------------------------------------------- */
  const typedTextEl = document.getElementById('typedText');

  // Array of job titles to type through
  const phrases = [
    'Frontend Web Developer',
    'HTML & CSS Specialist',
    'JavaScript Developer',
    'UI Builder',
    'Remote-Ready Developer',
  ];

  let phraseIndex = 0;    // Which phrase we're currently typing
  let charIndex = 0;      // Which character we're at
  let isDeleting = false; // Are we erasing or typing?

  const typeSpeed = 80;    // Milliseconds between each typed character
  const deleteSpeed = 50;  // Milliseconds between each deleted character
  const waitTime = 2000;   // Pause time after full phrase is typed

  function type() {
    if (!typedTextEl) return; // Safety check — stop if element doesn't exist

    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      // Remove one character from the end
      typedTextEl.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
    } else {
      // Add one character
      typedTextEl.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
    }

    // Determine next action and timing
    let delay = isDeleting ? deleteSpeed : typeSpeed;

    if (!isDeleting && charIndex === currentPhrase.length) {
      // Finished typing the full phrase → wait, then start deleting
      delay = waitTime;
      isDeleting = true;

    } else if (isDeleting && charIndex === 0) {
      // Finished deleting → move to next phrase
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length; // Loop back to 0 at end
    }

    // Schedule the next call to type() after `delay` milliseconds
    setTimeout(type, delay);
  }

  // Start the typing animation (with a small initial delay)
  setTimeout(type, 500);


  /* ----------------------------------------------------------
     5. SCROLL REVEAL ANIMATIONS
     
     Elements with [data-reveal] attributes start invisible
     and slide into view as you scroll to them.
     
     CSS defines the starting state:
       [data-reveal] { opacity: 0; transform: translateY(40px); }
     
     JavaScript adds .revealed when the element enters viewport:
       [data-reveal].revealed { opacity: 1; transform: translate(0,0); }
     
     IntersectionObserver is used again — most efficient approach.
  ---------------------------------------------------------- */
  const revealElements = document.querySelectorAll('[data-reveal]');

  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry, index) {
        if (entry.isIntersecting) {
          // Stagger the animation: each element reveals slightly after the previous
          // This creates a nice "cascade" effect when multiple elements appear together
          setTimeout(function () {
            entry.target.classList.add('revealed');
          }, index * 100); // 100ms delay between each element

          // Stop observing after revealing (animation only plays once)
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1, // Trigger when 10% of the element is visible
    }
  );

  revealElements.forEach(function (el) {
    revealObserver.observe(el);
  });


  /* ----------------------------------------------------------
     6. SKILL BAR ANIMATION
     
     When the Skills section scrolls into view, the progress
     bars animate from 0% to their target width.
     
     Each bar has data-level="85" in HTML.
     CSS uses transition: width 1.5s ease; for smooth animation.
     
     We just need to SET the width at the right moment.
  ---------------------------------------------------------- */
  const skillFills = document.querySelectorAll('.skill-fill');

  const skillObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const fills = entry.target.querySelectorAll('.skill-fill');
          fills.forEach(function (fill) {
            // Read the data-level attribute from HTML
            const level = fill.getAttribute('data-level');
            if (level) {
              // Set width — CSS transition animates it smoothly
              fill.style.width = level + '%';
            }
          });
          // Unobserve: only animate once
          skillObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  // Observe the skills section (parent of all bars)
  const skillsSection = document.getElementById('skills');
  if (skillsSection) {
    skillObserver.observe(skillsSection);
  }


  /* ----------------------------------------------------------
     7. BACK TO TOP BUTTON
     
     The button is hidden by default (opacity: 0 in CSS).
     We show it when the user scrolls more than 300px down.
     Clicking it scrolls smoothly back to the top.
  ---------------------------------------------------------- */
  const backToTopBtn = document.getElementById('backToTop');

  function handleBackToTop() {
    if (backToTopBtn) {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('visible');    // Show button
      } else {
        backToTopBtn.classList.remove('visible'); // Hide button
      }
    }
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      // Scroll to position 0,0 (top-left corner of page) with smooth animation
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  /* ----------------------------------------------------------
     8. SCROLL EVENT LISTENER
     
     All the things that need to happen as the user scrolls
     are bundled here for efficiency.
     
     'scroll' fires many times per second as you scroll —
     we handle all scroll effects in one place.
  ---------------------------------------------------------- */
  window.addEventListener('scroll', function () {
    handleNavScroll();
    handleBackToTop();
  });

  // Run once immediately on page load (in case user is already scrolled)
  handleNavScroll();
  handleBackToTop();


  /* ----------------------------------------------------------
     9. FOOTER YEAR
     
     Automatically updates the copyright year.
     So you never need to manually update "© 2025" to "© 2026".
  ---------------------------------------------------------- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
    // new Date() = current date/time
    // .getFullYear() = returns just the year number (e.g. 2026)
  }


  /* ----------------------------------------------------------
     10. SMOOTH ANCHOR SCROLLING
     
     When nav links like <a href="#about"> are clicked,
     this code makes the page scroll smoothly to that section
     instead of jumping instantly.
     
     CSS smooth scroll is set globally, but this adds extra
     control and prevents URL hash issues.
  ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    // 'a[href^="#"]' = all <a> tags whose href STARTS WITH "#"
    anchor.addEventListener('click', function (e) {
      const href = anchor.getAttribute('href');

      // Don't intercept the resume button (it has its own behavior)
      if (href === '#' || href === '') return;

      // Find the target section element
      const targetEl = document.querySelector(href);
      if (targetEl) {
        e.preventDefault(); // Stop the default instant-jump behavior

        const navHeight = navbar ? navbar.offsetHeight : 80;
        // offsetHeight = height of the navbar in pixels
        // We offset the scroll by this so the section isn't hidden behind the nav

        const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;
        // getBoundingClientRect().top = distance from viewport top to element
        // window.scrollY = current scroll position
        // Together: the element's absolute position from page top
        // We subtract navHeight so content isn't hidden under the fixed navbar

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth', // Animated scroll
        });
      }
    });
  });


  /* ----------------------------------------------------------
     11. PROJECT CARD HOVER EFFECT
     
     A subtle parallax-like tilt effect on project cards.
     As the mouse moves over a card, the card slightly tilts
     toward the cursor — a subtle premium touch.
  ---------------------------------------------------------- */
  const projectCards = document.querySelectorAll('.project-card');

  projectCards.forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      const rect = card.getBoundingClientRect();
      // rect contains the card's position and dimensions

      // Calculate mouse position relative to card center
      // Ranges from -1 to +1
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      // Apply a subtle tilt (max ±5 degrees)
      card.style.transform = `
        translateY(-5px)
        rotateX(${-y * 3}deg)
        rotateY(${x * 3}deg)
      `;
    });

    card.addEventListener('mouseleave', function () {
      // Reset when mouse leaves
      card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
    });
  });


  /* ----------------------------------------------------------
     12. STRENGTH CARD STAGGER DELAY
     
     Each strength card gets a slightly later animation delay
     so they appear one after another instead of all at once.
     This is the "stagger" effect.
  ---------------------------------------------------------- */
  const strengthCards = document.querySelectorAll('.strength-card');
  strengthCards.forEach(function (card, i) {
    card.style.transitionDelay = (i * 0.1) + 's';
    // Card 0: 0s delay, Card 1: 0.1s delay, Card 2: 0.2s, etc.
  });


  /* ----------------------------------------------------------
     13. RESUME BUTTON
     
     The "Download CV" button currently links to "#".
     Here we intercept the click and show a helpful message
     until a real resume file is linked.
     
     TO ACTIVATE:
     - Upload your resume PDF somewhere (Google Drive, Dropbox)
     - Get a direct download link
     - Replace the href="#" on the resume button in HTML
     - Then delete this event listener below
  ---------------------------------------------------------- */
  const resumeBtn = document.getElementById('resumeBtn');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', function (e) {
      const href = resumeBtn.getAttribute('href');
      // Only show the alert if href is still "#" (not replaced yet)
      if (href === '#') {
        e.preventDefault();
        // Show a native browser alert
        alert(
          '📄 Resume PDF coming soon!\n\n' +
          'To get my resume, please contact me directly at:\n' +
          'kindnesstimothy21@gmail.com\n\n' +
          'Or send a message through the contact form below.'
        );
      }
    });
  }


  /* ----------------------------------------------------------
     BONUS: TYPING CURSOR VISIBILITY
     
     If the user has already interacted with the page and
     the typing animation is running, make sure the cursor
     is always blinking. This is handled in CSS with @keyframes blink.
  ---------------------------------------------------------- */


}); // End of DOMContentLoaded



/* ============================================================
   CONTACT FORM HANDLER
   
   This function is called when the "Send Message" button is clicked.
   It's defined OUTSIDE the DOMContentLoaded wrapper so it can be
   accessed from the HTML onclick attribute.
   
   HOW FORMS WORK:
   - We read the values from each input field
   - We validate them (check they're not empty)
   - We show a success or error message
   
   TO CONNECT TO A REAL EMAIL SERVICE:
   1. Go to https://formspree.io and create a free account
   2. Create a new form — you'll get a form ID like "xpzgvkla"
   3. Replace the fetch URL below with: https://formspree.io/f/YOUR_FORM_ID
   4. Uncomment the fetch block below
   ============================================================ */
function handleFormSubmit() {
  // Read values from each input field
  const name = document.getElementById('userName').value.trim();
  const email = document.getElementById('userEmail').value.trim();
  const subject = document.getElementById('userSubject').value.trim();
  const message = document.getElementById('userMessage').value.trim();
  const submitBtn = document.getElementById('submitBtn');
  const formMsg = document.getElementById('formMessage');

  // Remove any previous messages
  formMsg.className = 'form-message';
  formMsg.textContent = '';

  /* --- Validation: Check required fields --- */
  if (!name || !email || !subject || !message) {
    // Show error if any field is empty
    formMsg.className = 'form-message error';
    formMsg.textContent = '⚠️ Please fill in all required fields.';
    return; // Stop here — don't submit
  }

  // Basic email validation using a Regular Expression (regex)
  // This checks that the email has the format: something@something.something
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    formMsg.className = 'form-message error';
    formMsg.textContent = '⚠️ Please enter a valid email address.';
    return;
  }

  /* --- Simulate form submission (since no backend is connected) ---
     
     In a real scenario, you'd replace this with a fetch() call to
     Formspree or another form service.
     
     For now, we just:
     1. Disable the button (prevent double-clicking)
     2. Change button text to "Sending..."
     3. Wait 1.5 seconds (simulating a network request)
     4. Show a success message
     5. Clear the form
  */

  // Disable button and show loading state
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

  setTimeout(function () {
    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';

    // Show success message
    formMsg.className = 'form-message success';
    formMsg.textContent =
      '✅ Message sent! Thanks ' + name + ' — I\'ll reply within 24 hours.';

    // Clear all input fields
    document.getElementById('userName').value = '';
    document.getElementById('userEmail').value = '';
    document.getElementById('userSubject').value = '';
    document.getElementById('userMessage').value = '';

    // Auto-hide success message after 6 seconds
    setTimeout(function () {
      formMsg.className = 'form-message';
      formMsg.textContent = '';
    }, 6000);

  }, 1500);

  /*
  ============================================================
  REAL FORMSPREE SUBMISSION CODE (uncomment to activate):
  ============================================================

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

  fetch('https://formspree.io/f/YOUR_FORM_ID', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, subject, message })
  })
  .then(function(res) {
    if (res.ok) {
      formMsg.className = 'form-message success';
      formMsg.textContent = '✅ Message sent! I\'ll reply within 24 hours.';
      document.getElementById('userName').value = '';
      document.getElementById('userEmail').value = '';
      document.getElementById('userSubject').value = '';
      document.getElementById('userMessage').value = '';
    } else {
      throw new Error('Server error');
    }
  })
  .catch(function() {
    formMsg.className = 'form-message error';
    formMsg.textContent = '❌ Something went wrong. Please email me directly.';
  })
  .finally(function() {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
  });
  ============================================================
  */
}
