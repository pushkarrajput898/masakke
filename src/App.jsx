import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const containerRef = useRef(null);
  const cursorRef = useRef(null);
  const videoRef = useRef(null);
  const menuTl = useRef(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeExpertiseIndex, setActiveExpertiseIndex] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);


  const expertiseItemsData = [
    { text: "Luxury Villas, Hotels & Townships", img: "/about_luxury.webp" },
    { text: "Bespoke Interior Consultation", img: "/portfolio_1.webp" },
    { text: "New Business & Product Lines", img: "/portfolio_2.webp" },
    { text: "Global Sourcing: Europe & Asia", img: "/portfolio_3.webp" },
    { text: "45+ Exclusive Partner Brands", img: "/portfolio_4.webp" }
  ];

  // Preload WebP images and animate progress bar
  useEffect(() => {
    const imagesToPreload = [
      '/about_luxury.webp',
      '/portfolio_1.webp',
      '/portfolio_2.webp',
      '/portfolio_3.webp',
      '/portfolio_4.webp'
    ];

    let loadedCount = 0;
    const totalImages = imagesToPreload.length;
    let targetProgress = 0;
    let currentProgress = 0;
    let animationFrameId;

    const animate = () => {
      if (currentProgress < targetProgress) {
        // Increment progress smoothly
        currentProgress += Math.min(2, targetProgress - currentProgress);
        setLoadingProgress(currentProgress);
      }
      
      if (currentProgress < 100) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };
    
    // Start animation loop
    animationFrameId = requestAnimationFrame(animate);

    const handleImageLoad = () => {
      loadedCount++;
      targetProgress = Math.round((loadedCount / totalImages) * 100);
    };

    if (totalImages === 0) {
      targetProgress = 100;
    } else {
      imagesToPreload.forEach((src) => {
        const img = new Image();
        img.src = src;
        img.onload = handleImageLoad;
        img.onerror = handleImageLoad; // fallback
      });
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Preloader exit and page load animations trigger
  useEffect(() => {
    if (loadingProgress >= 100) {
      const exitTl = gsap.timeline({
        onComplete: () => {
          setIsLoading(false);
        }
      });

      exitTl.to(".preloader-content", {
        opacity: 0,
        y: -30,
        duration: 0.6,
        ease: "power2.inOut"
      })
      .to(".panel-left", {
        xPercent: -100,
        duration: 1.0,
        ease: "power4.inOut"
      }, "-=0.3")
      .to(".panel-right", {
        xPercent: 100,
        duration: 1.0,
        ease: "power4.inOut"
      }, "-=1.0")
      .call(() => {
        // Trigger load animations
        const loadTl = gsap.timeline();
        loadTl.fromTo(".brand-title", 
            { opacity: 0, y: 30, filter: "blur(10px)" }, 
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 2, ease: "power4.out" }
        )
        .fromTo(".brand-subtitle", 
            { opacity: 0, y: 20 }, 
            { opacity: 1, y: 0, duration: 1.5, ease: "power3.out" }, 
            "-=1.5"
        )
        .fromTo(".navbar",
            { opacity: 0, y: -20 },
            { opacity: 1, y: 0, duration: 1.5, ease: "power3.out" },
            "-=1.5"
        );
      });
    }
  }, [loadingProgress]);

  useEffect(() => {
    const isMobile = window.innerWidth <= 768;

    // Custom Cursor Logic
    const cursor = cursorRef.current;
    let mm = gsap.matchMedia();

    mm.add("(min-width: 769px)", () => {
      gsap.set(cursor, { xPercent: -50, yPercent: -50 });
      
      const moveCursor = (e) => {
        gsap.to(cursor, {
          x: e.clientX,
          y: e.clientY,
          duration: 0.5,
          ease: "power4.out"
        });
      };
      window.addEventListener('mousemove', moveCursor);

      const interactiveElements = document.querySelectorAll('a, button, .portfolio-item, .expertise-item, .menu-toggle');
      const addActive = () => cursor.classList.add('active');
      const removeActive = () => cursor.classList.remove('active');

      interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', addActive);
        el.addEventListener('mouseleave', removeActive);
      });

      return () => {
        window.removeEventListener('mousemove', moveCursor);
        interactiveElements.forEach(el => {
          el.removeEventListener('mouseenter', addActive);
          el.removeEventListener('mouseleave', removeActive);
        });
      };
    });

    // Menu Timeline Setup
    menuTl.current = gsap.timeline({ paused: true })
      .to(".full-screen-menu", {
          clipPath: "circle(150% at 95% 5%)",
          duration: 1.2,
          ease: "power4.inOut"
      })
      .fromTo(".menu-link", 
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" },
          "-=0.6"
      );
      
    gsap.set(".full-screen-menu", { clipPath: "circle(0% at 95% 5%)" });

    // Video Logic: Play smoothly at a faster, vivid baseline speed
    if (videoRef.current) {
        videoRef.current.playbackRate = 1.5; // Sped up baseline for dynamic feel
    }

    // Hero Scroll Animation with MatchMedia for perfect responsiveness
    mm.add({
        isDesktop: "(min-width: 769px)",
        isMobile: "(max-width: 768px)"
    }, (context) => {
        let { isMobile } = context.conditions;

        const heroTl = gsap.timeline({
            scrollTrigger: {
                trigger: ".hero-pin-wrapper",
                start: "top top",
                end: isMobile ? "+=800" : "+=1500",
                scrub: 1.5,
                pin: true,
            }
        });

        if (isMobile) {
            gsap.set(".mobile-mask", { display: "none" });
            // Smoothly shrink into a card without disappearing
            heroTl.to(".video-scale-container", {
                scale: 0.85,
                borderRadius: "24px",
                ease: "power2.inOut"
            }, 0);
            heroTl.to(".hero-content", {
                opacity: 0,
                y: -50,
                ease: "power2.inOut"
            }, 0);
        } else {
            // Desktop: Elegant framing with side masks
            heroTl.to(".video-scale-container", {
                scale: 0.7, 
                borderRadius: "30px",
                ease: "power2.inOut"
            }, 0);
            heroTl.to(".foliage-left", { x: "0%", ease: "power2.inOut" }, 0);
            heroTl.to(".foliage-right", { x: "0%", ease: "power2.inOut" }, 0);
            heroTl.to(".hero-content", {
                opacity: 0,
                y: -100,
                filter: "blur(10px)",
                ease: "power2.inOut"
            }, 0);
        }
    });

    // About Section Fade Up
    const fadeElements = gsap.utils.toArray('.gs-fade-up');
    fadeElements.forEach(elem => {
        gsap.fromTo(elem, 
            { opacity: 0, y: 40 },
            {
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                },
                opacity: 1,
                y: 0,
                duration: 1.5,
                ease: "power3.out",
                delay: elem.classList.contains('delay') ? 0.3 : 0
            }
        );
    });

    // About Image Parallax
    gsap.to(".about-img", {
        scrollTrigger: {
            trigger: ".about-image-wrapper",
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5
        },
        y: -100,
        ease: "none"
    });

    // Navbar Scroll Listener
    const handleScroll = () => {
        const navbar = document.querySelector(".navbar");
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add("scrolled");
            } else {
                navbar.classList.remove("scrolled");
            }
        }
    };
    window.addEventListener('scroll', handleScroll);

    // Horizontal Scroll
    const horizontalScrollWrapper = document.querySelector('.horizontal-scroll-wrapper');
    if (horizontalScrollWrapper) {
        const getScrollAmount = () => -(horizontalScrollWrapper.scrollWidth - window.innerWidth + (window.innerWidth * 0.1));

        const scrollTween = gsap.to(horizontalScrollWrapper, {
            x: getScrollAmount,
            ease: "none",
            scrollTrigger: {
                trigger: ".horizontal-scroll-container",
                start: "top top",
                end: () => `+=${getScrollAmount() * -1}`,
                pin: true,
                scrub: 1.5,
                invalidateOnRefresh: true,
                snap: {
                    snapTo: 1 / 3,
                    duration: 0.6,
                    delay: 0.1,
                    ease: "power2.inOut"
                }
            }
        });

        // Scale and fade cards when they scroll into viewport, and add subtle horizontal image parallax
        const cards = gsap.utils.toArray(".portfolio-item");
        cards.forEach((card) => {
            const img = card.querySelector("img");
            
            // Card scale and opacity
            gsap.fromTo(card,
                { scale: 0.85, opacity: 0.3 },
                {
                    scale: 1,
                    opacity: 1,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: card,
                        containerAnimation: scrollTween,
                        start: "left 95%",
                        end: "left 40%",
                        scrub: 1
                    }
                }
            );

            // Image parallax shift inside card
            if (img) {
                gsap.fromTo(img,
                    { xPercent: -10 },
                    {
                        xPercent: 10,
                        ease: "none",
                        scrollTrigger: {
                            trigger: card,
                            containerAnimation: scrollTween,
                            start: "left 100%",
                            end: "right 0%",
                            scrub: true
                        }
                    }
                );
            }
        });
    }

    return () => {
        mm.revert();
        ScrollTrigger.getAll().forEach(t => t.kill());
        window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const toggleMenu = () => {
    if (!isMenuOpen) {
      setIsMenuOpen(true);
      menuTl.current.play();
      document.body.style.overflow = "hidden"; // Prevent scrolling when menu is open
    } else {
      setIsMenuOpen(false);
      menuTl.current.reverse();
      document.body.style.overflow = "auto";
    }
  };

  return (
    <div ref={containerRef}>
      {isLoading && (
        <div className="preloader">
            <div className="preloader-panel panel-left"></div>
            <div className="preloader-panel panel-right"></div>
            <div className="preloader-content">
                <h2 className="preloader-title">Masakee Da Ricchi</h2>
                <div className="preloader-bar-container">
                    <div className="preloader-bar" style={{ width: `${loadingProgress}%` }}></div>
                </div>
                <div className="preloader-status">
                    <span>CURATING OPULENCE</span>
                    <span>{Math.round(loadingProgress)}%</span>
                </div>
            </div>
        </div>
      )}
      <div className="custom-cursor" ref={cursorRef}></div>

      <nav className="navbar">
          <div className="logo-container">
              <div className="logo-text">Masakee Da Ricchi</div>
              <div className="logo-bar"></div>
          </div>
          <div className={`menu-toggle ${isMenuOpen ? 'active' : ''}`} onClick={toggleMenu}>
              <span className="line"></span>
              <span className="line"></span>
          </div>
      </nav>

      {/* Full Screen Menu */}
      <div className="full-screen-menu">
          <div className="menu-links-container">
              <a href="#" className="menu-link" onClick={toggleMenu}>Atelier</a>
              <a href="#" className="menu-link" onClick={toggleMenu}>Expertise</a>
              <a href="#" className="menu-link" onClick={toggleMenu}>Masterpieces</a>
              <a href="#" className="menu-link" onClick={toggleMenu}>Journal</a>
              <a href="#" className="menu-link" onClick={toggleMenu}>Inquiries</a>
          </div>
      </div>

      <section className="hero-pin-wrapper">
          <div className="video-scale-container">
              <video autoPlay loop muted playsInline className="hero-video" ref={videoRef} src="/luxury-interior.mp4">
                  Your browser does not support HTML5 video.
              </video>
              <div className="video-overlay"></div>
          </div>
          
          <div className="hero-content">
              <h1 className="brand-title">Masakee Da Ricchi</h1>
              <p className="brand-subtitle">Bespoke Elegance & Opulent Living</p>
          </div>

          <div className="masks-container">
              <div className="foliage-mask foliage-left desktop-mask">
                  <svg viewBox="0 0 300 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0,0 L200,0 C120,50 180,150 250,200 C300,230 220,300 200,350 C180,400 260,450 280,500 C300,550 200,600 220,700 C240,800 300,850 260,950 L280,1000 L0,1000 Z" fill="#050505" />
                      <path d="M200,0 C120,50 180,150 250,200 C300,230 220,300 200,350 C180,400 260,450 280,500 C300,550 200,600 220,700 C240,800 300,850 260,950 L280,1000" fill="none" stroke="rgba(212,175,55,0.2)" strokeWidth="1" />
                  </svg>
              </div>
              <div className="foliage-mask foliage-right desktop-mask">
                  <svg viewBox="0 0 300 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M300,0 L100,0 C180,50 120,150 50,200 C0,230 80,300 100,350 C120,400 40,450 20,500 C0,550 100,600 80,700 C60,800 0,850 40,950 L20,1000 L300,1000 Z" fill="#050505" />
                      <path d="M100,0 C180,50 120,150 50,200 C0,230 80,300 100,350 C120,400 40,450 20,500 C0,550 100,600 80,700 C60,800 0,850 40,950 L20,1000" fill="none" stroke="rgba(212,175,55,0.2)" strokeWidth="1" />
                  </svg>
              </div>
              <div className="foliage-mask foliage-top mobile-mask">
                  <svg viewBox="0 0 1000 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0,0 L0,200 C50,120 150,180 200,250 C230,300 300,220 350,200 C400,180 450,260 500,280 C550,300 600,200 700,220 C800,240 850,300 950,260 L1000,280 L1000,0 Z" fill="#050505" />
                      <path d="M0,200 C50,120 150,180 200,250 C230,300 300,220 350,200 C400,180 450,260 500,280 C550,300 600,200 700,220 C800,240 850,300 950,260 L1000,280" fill="none" stroke="rgba(212,175,55,0.2)" strokeWidth="1" />
                  </svg>
              </div>
              <div className="foliage-mask foliage-bottom mobile-mask">
                  <svg viewBox="0 0 1000 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0,300 L0,100 C50,180 150,120 200,50 C230,0 300,80 350,100 C400,120 450,40 500,20 C550,0 600,100 700,80 C800,60 850,0 950,40 L1000,20 L1000,300 Z" fill="#050505" />
                      <path d="M0,100 C50,180 150,120 200,50 C230,0 300,80 350,100 C400,120 450,40 500,20 C550,0 600,100 700,80 C800,60 850,0 950,40 L1000,20" fill="none" stroke="rgba(212,175,55,0.2)" strokeWidth="1" />
                  </svg>
              </div>
          </div>
      </section>

      <section className="about-section">
          <div className="container">
              <div className="about-grid">
                  <div className="about-text">
                      <h2 className="section-title gs-fade-up">A Philosophy of Opulence</h2>
                      <p className="gs-fade-up">At Masakee Da Ricchi, we believe that true luxury is found in the meticulous curation of space, light, and texture. Our bespoke interior architecture transforms mere residences into palatial sanctuaries of unparalleled elegance.</p>
                      <p className="gs-fade-up delay">Each commission is an intimately personal journey, blending classical sophistication with avant-garde modernism to craft environments that transcend time.</p>
                      <div className="gs-fade-up delay mt-4">
                          <a href="#" className="btn-gold">Discover Our Heritage</a>
                      </div>
                  </div>
                  <div className="about-image-wrapper gs-fade-up">
                      <img src="/about_luxury.webp" alt="Luxury Interior" className="about-img" />
                  </div>
              </div>
          </div>
      </section>

      <section className="expertise-section">
          <div className="expertise-bg-images">
              {expertiseItemsData.map((item, index) => (
                  <img 
                      key={index} 
                      src={item.img} 
                      className={`expertise-bg-img ${activeExpertiseIndex === index ? 'active' : ''}`} 
                      alt={item.text} 
                  />
              ))}
              <div className="expertise-overlay"></div>
          </div>

          <div className="container expertise-content">
              <h2 className="section-title text-center mb-5 gs-fade-up"><span className="text-gold">Our</span> Expertise</h2>
              <ul className="expertise-list interactive">
                  {expertiseItemsData.map((item, index) => (
                      <li 
                          key={index} 
                          onMouseEnter={() => setActiveExpertiseIndex(index)}
                          className="expertise-item gs-fade-up"
                      >
                          <span className="expertise-number">0{index + 1}</span>
                          <span className="expertise-text">{item.text}</span>
                      </li>
                  ))}
              </ul>
          </div>
      </section>

      <section className="portfolio-section">
          <div className="container">
              <h2 className="section-title text-center gs-fade-up mb-5">Curated <span className="text-gold">Masterpieces</span></h2>
          </div>
          
          <div className="horizontal-scroll-container">
              <div className="horizontal-scroll-wrapper">
                  <div className="portfolio-item">
                      <div className="portfolio-image">
                          <img src="/portfolio_1.webp" alt="Spatial Alchemy" />
                      </div>
                      <div className="portfolio-info">
                          <h3>Spatial Alchemy</h3>
                          <p>Architectural Reimagination</p>
                      </div>
                  </div>
                  <div className="portfolio-item">
                      <div className="portfolio-image">
                          <img src="/portfolio_2.webp" alt="Luminous Form" />
                      </div>
                      <div className="portfolio-info">
                          <h3>Luminous Form</h3>
                          <p>Bespoke Lighting Design</p>
                      </div>
                  </div>
                  <div className="portfolio-item">
                      <div className="portfolio-image">
                          <img src="/portfolio_3.webp" alt="Tactile Grandeur" />
                      </div>
                      <div className="portfolio-info">
                          <h3>Tactile Grandeur</h3>
                          <p>Custom Furnishings</p>
                      </div>
                  </div>
                  <div className="portfolio-item">
                      <div className="portfolio-image">
                          <img src="/portfolio_4.webp" alt="Verdant Sanctuaries" />
                      </div>
                      <div className="portfolio-info">
                          <h3>Verdant Sanctuaries</h3>
                          <p>Interior Landscaping</p>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      <footer className="footer">
          <div className="container">
              <div className="footer-content">
                  <h2 className="brand-title-small">Masakee Da Ricchi</h2>
                  <div className="footer-links">
                      <a href="#">Inquiries</a>
                      <a href="#">Journal</a>
                      <a href="#">Atelier</a>
                  </div>
                  <p className="copyright">&copy; 2026 Masakee Da Ricchi. All Rights Reserved.</p>
                  <p className="creator-credit">made with love by pushkarrajput</p>
              </div>
          </div>
      </footer>
    </div>
  );
}

export default App;
