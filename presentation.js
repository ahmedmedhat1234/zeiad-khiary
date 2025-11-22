/* ============================================
   LASER PRESENTATION - PROFESSIONAL JAVASCRIPT
   ============================================ */

class LaserPresentation {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 10;
        this.isTransitioning = false;
        this.isAutoPlaying = false;
        this.autoPlayInterval = null;
        this.autoPlayDelay = 8000; // 8 seconds per slide
        this.init();
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.initializeFirstSlide();
        this.updateUI();
    }

    cacheElements() {
        this.slides = document.querySelectorAll('.slide');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.playBtn = document.getElementById('playBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.menuToggle = document.getElementById('menuToggle');
        this.sidebarNav = document.getElementById('sidebarNav');
        this.closeSidebar = document.getElementById('closeSidebar');
        this.slidesList = document.getElementById('slidesList');
        this.loadingScreen = document.getElementById('loadingScreen');
        this.currentSlideSpan = document.getElementById('currentSlide');
        this.totalSlidesSpan = document.getElementById('totalSlides');
        this.progressFill = document.getElementById('progressFill');
        this.container = document.querySelector('.presentation-container');
    }

    initializeFirstSlide() {
        // Hide loading screen
        if (this.loadingScreen) {
            setTimeout(() => {
                this.loadingScreen.classList.add('hidden');
                setTimeout(() => {
                    this.loadingScreen.style.display = 'none';
                }, 500);
            }, 2000);
        }
        
        // Activate first slide
        const firstSlide = document.querySelector('[data-slide="1"]');
        if (firstSlide) {
            firstSlide.classList.add('active');
        }
        
        // Trigger animations for first slide
        setTimeout(() => {
            this.triggerSlideAnimations(1);
        }, 500);
        
        // Initialize slides list
        this.initializeSlidesList();
    }
    
    initializeSlidesList() {
        if (!this.slidesList) return;
        
        this.slidesList.innerHTML = '';
        
        const slideTitles = [
            'العنوان الرئيسي',
            'وصف المشروع',
            'الفجوة السعرية',
            'معدات الورشة',
            'مكونات الماكينة',
            'الموقع والبنية التحتية',
            'الفريق والكفاءات',
            'التكاليف والربحية',
            'نقطة التعادل والمخاطر',
            'خطة التوسع'
        ];
        
        this.slides.forEach((slide, index) => {
            const slideNumber = index + 1;
            const slideTitle = slideTitles[index] || `الشريحة ${slideNumber}`;
            
            const slideItem = document.createElement('div');
            slideItem.className = 'slide-item';
            slideItem.dataset.slide = slideNumber;
            if (slideNumber === this.currentSlide) {
                slideItem.classList.add('active');
            }
            
            slideItem.innerHTML = `
                <span class="slide-number">${slideNumber}</span>
                <span class="slide-title-text">${slideTitle}</span>
            `;
            
            slideItem.addEventListener('click', () => {
                this.goToSlide(slideNumber);
            });
            
            this.slidesList.appendChild(slideItem);
        });
    }
    
    toggleSidebar() {
        if (!this.sidebarNav) return;
        this.sidebarNav.classList.toggle('active');
    }
    
    getSlideTitle(slide) {
        const titleElement = slide.querySelector('.slide-title, .main-title');
        if (titleElement) {
            return titleElement.textContent.trim();
        }
        return `الشريحة ${slide.dataset.slide}`;
    }

    attachEventListeners() {
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.previousSlide());
        }
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.nextSlide());
        }
        if (this.playBtn) {
            this.playBtn.addEventListener('click', () => this.toggleAutoPlay());
        }
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.resetPresentation());
        }
        if (this.fullscreenBtn) {
            this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        }
        if (this.menuToggle) {
            this.menuToggle.addEventListener('click', () => this.toggleSidebar());
        }
        if (this.closeSidebar) {
            this.closeSidebar.addEventListener('click', () => this.toggleSidebar());
        }
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Fullscreen change listener
        document.addEventListener('fullscreenchange', () => this.handleFullscreenChange());
        document.addEventListener('webkitfullscreenchange', () => this.handleFullscreenChange());
        document.addEventListener('mozfullscreenchange', () => this.handleFullscreenChange());
        document.addEventListener('MSFullscreenChange', () => this.handleFullscreenChange());
        
        // Touch events for mobile
        let touchStartX = 0;
        let touchEndX = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });
        
        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        });
        
        // Close sidebar on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.sidebarNav && this.sidebarNav.classList.contains('active')) {
                    this.toggleSidebar();
                }
            }
        });
        
        // Close sidebar when clicking outside
        if (this.sidebarNav) {
            this.sidebarNav.addEventListener('click', (e) => {
                if (e.target === this.sidebarNav) {
                    this.toggleSidebar();
                }
            });
        }
    }

    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left (next slide in RTL)
                this.nextSlide();
            } else {
                // Swipe right (previous slide in RTL)
                this.previousSlide();
            }
        }
    }

    handleKeyboard(event) {
        if (this.isTransitioning) return;

        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowUp':
                this.nextSlide();
                break;
            case 'ArrowLeft':
            case 'ArrowDown':
                this.previousSlide();
                break;
            case ' ':
            case 'Space':
                event.preventDefault();
                this.toggleAutoPlay();
                break;
            case 'Home':
                event.preventDefault();
                this.goToSlide(1);
                break;
            case 'End':
                event.preventDefault();
                this.goToSlide(this.totalSlides);
                break;
            case 'f':
            case 'F':
                event.preventDefault();
                this.toggleFullscreen();
                break;
            case 'm':
            case 'M':
                event.preventDefault();
                this.toggleSidebar();
                break;
        }
    }

    nextSlide() {
        if (this.isTransitioning) return;
        if (this.currentSlide < this.totalSlides) {
            this.currentSlide++;
            this.transitionToSlide();
        }
    }

    previousSlide() {
        if (this.isTransitioning) return;
        if (this.currentSlide > 1) {
            this.currentSlide--;
            this.transitionToSlide();
        }
    }

    goToSlide(slideNumber) {
        if (this.isTransitioning) return;
        if (slideNumber >= 1 && slideNumber <= this.totalSlides) {
            this.currentSlide = slideNumber;
            this.transitionToSlide();
        }
    }

    transitionToSlide() {
        this.isTransitioning = true;

        // Remove active class from all slides
        this.slides.forEach(slide => {
            slide.classList.remove('active', 'exit-left');
        });

        // Add active class to current slide
        const currentSlideElement = document.querySelector(`[data-slide="${this.currentSlide}"]`);
        if (currentSlideElement) {
            currentSlideElement.classList.add('active');
            
            // Trigger animations for current slide
            setTimeout(() => {
                this.triggerSlideAnimations(this.currentSlide);
            }, 300);
        }

        // Update UI
        this.updateUI();

        // Reset transition flag after animation completes
        setTimeout(() => {
            this.isTransitioning = false;
        }, 900);
    }

    triggerSlideAnimations(slideNumber) {
        const slide = document.querySelector(`[data-slide="${slideNumber}"]`);
        if (!slide) return;

        // Reset all stagger animations
        const staggerItems = slide.querySelectorAll('.stagger-item, .stagger-list-item');
        staggerItems.forEach((el, index) => {
            el.style.animation = 'none';
            el.style.opacity = '0';
            void el.offsetWidth; // Trigger reflow
            
            // Re-trigger with delay
            setTimeout(() => {
                el.style.animation = '';
                const delay = index * 0.1;
                if (el.classList.contains('stagger-item')) {
                    el.style.animation = `staggerFadeIn 0.8s ease-out ${delay}s forwards`;
                } else if (el.classList.contains('stagger-list-item')) {
                    el.style.animation = `staggerSlideIn 0.6s ease-out ${delay}s forwards`;
                }
            }, 150);
        });

        // Reset old animation classes
        const oldAnimatedElements = slide.querySelectorAll('[class*="animate-"]');
        oldAnimatedElements.forEach(el => {
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.animation = null;
        });
    }

    toggleAutoPlay() {
        if (this.isAutoPlaying) {
            this.stopAutoPlay();
        } else {
            this.startAutoPlay();
        }
    }

    startAutoPlay() {
        this.isAutoPlaying = true;
        if (this.playBtn) {
            this.playBtn.classList.add('active');
            const playIcon = this.playBtn.querySelector('span');
            if (playIcon) {
                playIcon.textContent = '⏸';
            }
        }
        
        this.autoPlayInterval = setInterval(() => {
            if (this.currentSlide < this.totalSlides) {
                this.nextSlide();
            } else {
                this.stopAutoPlay();
                // Optionally loop back to first slide
                // this.goToSlide(1);
            }
        }, this.autoPlayDelay);
    }

    stopAutoPlay() {
        this.isAutoPlaying = false;
        if (this.playBtn) {
            this.playBtn.classList.remove('active');
            const playIcon = this.playBtn.querySelector('span');
            if (playIcon) {
                playIcon.textContent = '▶';
            }
        }
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    resetPresentation() {
        this.stopAutoPlay();
        this.goToSlide(1);
    }

    toggleFullscreen() {
        if (!document.fullscreenElement && !document.webkitFullscreenElement && 
            !document.mozFullScreenElement && !document.msFullscreenElement) {
            // Enter fullscreen
            const element = this.container || document.documentElement;
            if (element.requestFullscreen) {
                element.requestFullscreen();
            } else if (element.webkitRequestFullscreen) {
                element.webkitRequestFullscreen();
            } else if (element.mozRequestFullScreen) {
                element.mozRequestFullScreen();
            } else if (element.msRequestFullscreen) {
                element.msRequestFullscreen();
            }
        } else {
            // Exit fullscreen
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    }
    
    handleFullscreenChange() {
        const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement || 
                                document.mozFullScreenElement || document.msFullscreenElement);
        if (this.container) {
            if (isFullscreen) {
                this.container.classList.add('fullscreen');
            } else {
                this.container.classList.remove('fullscreen');
            }
        }
    }
    
    updateSlidesListActive() {
        if (!this.slidesList) return;
        
        const slideItems = this.slidesList.querySelectorAll('.slide-item');
        slideItems.forEach((item, index) => {
            if (index + 1 === this.currentSlide) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    updateUI() {
        // Update slide counter
        if (this.currentSlideSpan) {
            this.currentSlideSpan.textContent = this.currentSlide;
        }
        if (this.totalSlidesSpan) {
            this.totalSlidesSpan.textContent = this.totalSlides;
        }

        // Update progress bar
        if (this.progressFill) {
            const progress = (this.currentSlide / this.totalSlides) * 100;
            this.progressFill.style.width = progress + '%';
        }
        
        // Update slides list
        this.updateSlidesListActive();

        // Update button states
        if (this.prevBtn) {
            this.prevBtn.disabled = this.currentSlide === 1;
            if (this.currentSlide === 1) {
                this.prevBtn.style.opacity = '0.4';
                this.prevBtn.style.cursor = 'not-allowed';
            } else {
                this.prevBtn.style.opacity = '1';
                this.prevBtn.style.cursor = 'pointer';
            }
        }

        if (this.nextBtn) {
            this.nextBtn.disabled = this.currentSlide === this.totalSlides;
            if (this.currentSlide === this.totalSlides) {
                this.nextBtn.style.opacity = '0.4';
                this.nextBtn.style.cursor = 'not-allowed';
            } else {
                this.nextBtn.style.opacity = '1';
                this.nextBtn.style.cursor = 'pointer';
            }
        }
    }
}

// Initialize presentation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const presentation = new LaserPresentation();
    
    // Make presentation globally accessible for debugging
    window.presentation = presentation;
    
    // Prevent context menu on long press (mobile)
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
    
    // Prevent text selection during presentation
    document.addEventListener('selectstart', (e) => {
        if (e.target.closest('.controls')) {
            return; // Allow selection in controls
        }
        e.preventDefault();
    });
});

