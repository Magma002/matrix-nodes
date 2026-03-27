import { ServerConfig, RobotConfig, RobotAnimationState, ParticleConfig, AnimationConfig } from '@/types';

export class AnimationManager {
    private particles: HTMLElement[] = [];
    private animationFrameId: number | null = null;

    // Robot Animation Calculations
    calculateRobotState(config: ServerConfig | RobotConfig): RobotAnimationState {
        // Ensure all config values are valid numbers
        const safeConfig = {
            ram: Math.max(0, config.ram || 0),
            cpu: Math.max(0, config.cpu || 0),
            storage: Math.max(0, config.storage || 0),
            players: Math.max(0, config.players || 0),
            location: config.location || 'mumbai'
        };

        const ramIntensity = Math.min(safeConfig.ram / 16, 1);
        const cpuIntensity = Math.min(safeConfig.cpu / 8, 1);
        const storageIntensity = Math.min(safeConfig.storage / 1000, 1);
        const playersIntensity = Math.min(safeConfig.players / 500, 1);

        const overallIntensity = (ramIntensity + cpuIntensity + storageIntensity + playersIntensity) / 4;

        // Location-based effects
        const locationEffect = this.getLocationEffect(safeConfig.location);

        return {
            powerLevel: Math.max(1, Math.min(10, Math.ceil(overallIntensity * 10))),
            coreGlow: Math.max(20, Math.min(60, 20 + ramIntensity * 40)),
            antennaSegments: Math.max(0, Math.min(8, safeConfig.cpu)),
            backpackScale: Math.max(1, Math.min(2, 1 + storageIntensity * 0.8)),
            armEnhancement: Math.max(1, Math.min(1.5, 1 + overallIntensity * 0.3)),
            overallGlow: Math.max(0.4, Math.min(0.8, 0.4 + overallIntensity * 0.4)),
            locationEffect,
        };
    }

    // Get location-specific visual effects
    private getLocationEffect(location: string) {
        const locationEffects: Record<string, { color: string; intensity: number; flag: string }> = {
            mumbai: { color: '#ff6b35', intensity: 0.8, flag: '🇮🇳' }, // Orange (India)
            noida: { color: '#138808', intensity: 0.7, flag: '🇮🇳' }, // Green (India)
            singapore: { color: '#ed1c24', intensity: 0.9, flag: '🇸🇬' }, // Red (Singapore)
            canada: { color: '#ff0000', intensity: 0.6, flag: '🇨🇦' }, // Red (Canada)
            london: { color: '#012169', intensity: 0.7, flag: '🇬🇧' }, // Blue (UK)
            sydney: { color: '#00843d', intensity: 0.8, flag: '🇦🇺' }, // Green (Australia)
        };

        return locationEffects[location] || locationEffects.mumbai;
    }

    // Apply robot animations
    applyRobotAnimations(robotElement: HTMLElement, state: RobotAnimationState): void {
        const core = robotElement.querySelector('.robot-core') as HTMLElement;
        const glow = robotElement.querySelector('.robot-glow') as HTMLElement;
        const backpack = robotElement.querySelector('.robot-backpack') as HTMLElement;
        const arms = robotElement.querySelectorAll('.arm') as NodeListOf<HTMLElement>;
        const antennaContainer = robotElement.querySelector('.antenna-segments') as HTMLElement;

        // Animate core
        if (core) {
            core.style.boxShadow = `0 0 ${state.coreGlow}px rgba(59, 130, 246, ${0.6 + state.coreGlow / 100})`;

            if (state.coreGlow > 40) {
                core.style.animation = 'corePulse 2s ease-in-out infinite';
            } else {
                core.style.animation = '';
            }
        }

        // Animate glow
        if (glow) {
            glow.style.opacity = state.overallGlow.toString();
            glow.style.transform = `translate(-50%, -50%) scale(${1 + state.overallGlow * 0.3})`;
        }

        // Animate backpack
        if (backpack) {
            backpack.style.transform = `scale(${state.backpackScale})`;
            backpack.style.opacity = (0.8 + state.backpackScale * 0.2).toString();

            if (state.backpackScale > 1.5) {
                backpack.style.boxShadow = '0 0 15px rgba(139, 92, 246, 0.6)';
            }
        }

        // Animate arms
        arms.forEach(arm => {
            arm.style.transform = `scale(${state.armEnhancement})`;

            if (state.armEnhancement > 1.2) {
                arm.style.boxShadow = '0 0 10px rgba(6, 182, 212, 0.5)';
            }
        });

        // Update antenna segments
        if (antennaContainer) {
            antennaContainer.innerHTML = '';

            for (let i = 0; i < state.antennaSegments; i++) {
                const segment = document.createElement('div');
                segment.className = 'antenna-segment';
                segment.style.animationDelay = `${i * 0.2}s`;
                antennaContainer.appendChild(segment);
            }
        }
    }

    // Trigger reaction animations
    triggerRobotReaction(robotElement: HTMLElement, type: keyof (ServerConfig | RobotConfig)): void {
        // Quick scale animation
        robotElement.style.transform = 'scale(1.02)';
        setTimeout(() => {
            robotElement.style.transform = 'scale(1)';
        }, 200);

        // Type-specific reactions with enhanced effects
        switch (type) {
            case 'ram':
                this.flashRobotCore(robotElement);
                this.animateRAMModules(robotElement);
                break;
            case 'cpu':
                this.flashAntenna(robotElement);
                this.animateCPUIndicators(robotElement);
                break;
            case 'storage':
                this.flashBackpack(robotElement);
                this.animateStorageLevels(robotElement);
                break;
            case 'players':
                this.flashArms(robotElement);
                this.animatePlayerIndicators(robotElement);
                break;
        }

        // Add upgrade particles
        this.createUpgradeParticles(robotElement);
    }

    private flashRobotCore(robotElement: HTMLElement): void {
        const core = robotElement.querySelector('.robot-core') as HTMLElement;
        if (!core) return;

        const originalShadow = core.style.boxShadow;
        core.style.boxShadow = '0 0 60px rgba(59, 130, 246, 1)';

        setTimeout(() => {
            core.style.boxShadow = originalShadow;
        }, 400);
    }

    private flashAntenna(robotElement: HTMLElement): void {
        const segments = robotElement.querySelectorAll('.antenna-segment') as NodeListOf<HTMLElement>;

        segments.forEach((segment, index) => {
            setTimeout(() => {
                segment.style.boxShadow = '0 0 20px rgba(6, 182, 212, 1)';
                setTimeout(() => {
                    segment.style.boxShadow = '0 0 5px rgba(6, 182, 212, 0.3)';
                }, 200);
            }, index * 50);
        });
    }

    private flashBackpack(robotElement: HTMLElement): void {
        const backpack = robotElement.querySelector('.robot-backpack') as HTMLElement;
        if (!backpack) return;

        backpack.style.boxShadow = '0 0 25px rgba(139, 92, 246, 1)';
        setTimeout(() => {
            backpack.style.boxShadow = '';
        }, 400);
    }

    private flashArms(robotElement: HTMLElement): void {
        const arms = robotElement.querySelectorAll('.arm') as NodeListOf<HTMLElement>;

        arms.forEach(arm => {
            arm.style.boxShadow = '0 0 15px rgba(6, 182, 212, 0.8)';
            setTimeout(() => {
                arm.style.boxShadow = '';
            }, 400);
        });
    }

    // Enhanced animation methods
    private animateRAMModules(robotElement: HTMLElement): void {
        const ramModules = robotElement.querySelectorAll('.ram-modules > div') as NodeListOf<HTMLElement>;

        ramModules.forEach((module, index) => {
            setTimeout(() => {
                module.style.boxShadow = '0 0 10px rgba(34, 197, 94, 0.8)';
                module.style.transform = 'scale(1.2)';

                setTimeout(() => {
                    module.style.boxShadow = '';
                    module.style.transform = 'scale(1)';
                }, 300);
            }, index * 50);
        });
    }

    private animateCPUIndicators(robotElement: HTMLElement): void {
        const cpuIndicators = robotElement.querySelectorAll('.cpu-indicator > div') as NodeListOf<HTMLElement>;

        cpuIndicators.forEach((indicator, index) => {
            setTimeout(() => {
                indicator.style.boxShadow = '0 0 8px rgba(6, 182, 212, 1)';
                indicator.style.transform = 'scale(1.5)';

                setTimeout(() => {
                    indicator.style.boxShadow = '';
                    indicator.style.transform = 'scale(1)';
                }, 200);
            }, index * 30);
        });
    }

    private animateStorageLevels(robotElement: HTMLElement): void {
        const storageLevels = robotElement.querySelectorAll('.storage-levels > div') as NodeListOf<HTMLElement>;

        storageLevels.forEach((level, index) => {
            setTimeout(() => {
                level.style.boxShadow = '0 0 8px rgba(139, 92, 246, 0.8)';
                level.style.transform = 'scaleY(1.3)';

                setTimeout(() => {
                    level.style.boxShadow = '';
                    level.style.transform = 'scaleY(1)';
                }, 250);
            }, index * 40);
        });
    }

    private animatePlayerIndicators(robotElement: HTMLElement): void {
        const playerIndicators = robotElement.querySelectorAll('.chest-panel .absolute.bottom-1 > div') as NodeListOf<HTMLElement>;

        playerIndicators.forEach((indicator, index) => {
            setTimeout(() => {
                indicator.style.boxShadow = '0 0 6px rgba(251, 191, 36, 1)';
                indicator.style.transform = 'scale(2)';

                setTimeout(() => {
                    indicator.style.boxShadow = '';
                    indicator.style.transform = 'scale(1)';
                }, 200);
            }, index * 60);
        });
    }

    private createUpgradeParticles(robotElement: HTMLElement): void {
        const particleCount = 6;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'absolute w-1 h-1 bg-accent-400 rounded-full animate-upgrade-particle pointer-events-none';
            particle.style.left = `${30 + Math.random() * 40}%`;
            particle.style.top = `${40 + Math.random() * 20}%`;
            particle.style.animationDelay = `${i * 0.1}s`;

            robotElement.appendChild(particle);

            // Remove particle after animation
            setTimeout(() => {
                if (particle.parentElement) {
                    particle.remove();
                }
            }, 2000);
        }
    }

    // Particle System
    initializeParticles(container: HTMLElement, config: ParticleConfig = this.getDefaultParticleConfig()): void {
        this.particles = [];

        for (let i = 0; i < config.count; i++) {
            this.createParticle(container, config);
        }

        // Continuously add new particles
        const addParticles = () => {
            if (this.particles.length < config.count) {
                this.createParticle(container, config);
            }

            this.animationFrameId = requestAnimationFrame(() => {
                setTimeout(addParticles, 2000);
            });
        };

        addParticles();
    }

    private createParticle(container: HTMLElement, config: ParticleConfig): void {
        const particle = document.createElement('div');
        particle.className = 'particle';

        const size = config.size.min + Math.random() * (config.size.max - config.size.min);
        const left = Math.random() * 100;
        const duration = config.speed.min + Math.random() * (config.speed.max - config.speed.min);
        const delay = Math.random() * 5;
        const opacity = config.opacity.min + Math.random() * (config.opacity.max - config.opacity.min);

        particle.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: rgba(59, 130, 246, ${opacity});
      border-radius: 50%;
      left: ${left}%;
      bottom: -10px;
      animation: particleFloat ${duration}s linear ${delay}s infinite;
      pointer-events: none;
    `;

        container.appendChild(particle);
        this.particles.push(particle);

        // Remove particle after animation
        setTimeout(() => {
            if (particle.parentElement) {
                particle.remove();
                const index = this.particles.indexOf(particle);
                if (index > -1) {
                    this.particles.splice(index, 1);
                }
            }
        }, (duration + delay) * 1000);
    }

    private getDefaultParticleConfig(): ParticleConfig {
        return {
            count: 30,
            size: { min: 2, max: 6 },
            speed: { min: 15, max: 35 },
            opacity: { min: 0.3, max: 0.7 },
        };
    }

    // Scroll Animations
    setupScrollAnimations(): IntersectionObserver {
        const observerOptions: IntersectionObserverInit = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px',
        };

        return new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in');

                    // Stagger child animations
                    const children = entry.target.querySelectorAll('.stagger-child');
                    children.forEach((child, index) => {
                        setTimeout(() => {
                            child.classList.add('animate-fade-in');
                        }, index * 100);
                    });
                }
            });
        }, observerOptions);
    }

    // Smooth scroll utility
    smoothScrollTo(targetId: string, offset: number = 80): void {
        const target = document.getElementById(targetId);
        if (!target) return;

        const elementPosition = target.offsetTop;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth',
        });
    }

    // Animation utilities
    createAnimation(element: HTMLElement, config: AnimationConfig): Animation {
        const keyframes = this.getKeyframes(config);

        return element.animate(keyframes, {
            duration: config.duration,
            delay: config.delay || 0,
            easing: config.easing || 'ease-out',
            iterations: config.repeat ? Infinity : 1,
        });
    }

    private getKeyframes(config: AnimationConfig): Keyframe[] {
        // Default fade-in keyframes
        return [
            { opacity: 0, transform: 'translateY(30px)' },
            { opacity: 1, transform: 'translateY(0)' },
        ];
    }

    // Cleanup
    destroy(): void {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        this.particles.forEach(particle => {
            if (particle.parentElement) {
                particle.remove();
            }
        });

        this.particles = [];
    }

    // Performance optimization
    optimizeForMobile(): void {
        // Reduce particle count on mobile
        const mobileParticleCount = Math.floor(this.particles.length / 2);

        this.particles.slice(mobileParticleCount).forEach(particle => {
            if (particle.parentElement) {
                particle.remove();
            }
        });

        this.particles = this.particles.slice(0, mobileParticleCount);
    }

    // Debounce utility for performance
    debounce<T extends (...args: any[]) => any>(
        func: T,
        wait: number
    ): (...args: Parameters<T>) => void {
        let timeout: NodeJS.Timeout;

        return (...args: Parameters<T>) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    }
}

// Create singleton instance
export const animationManager = new AnimationManager();

// Export convenience functions
export const {
    calculateRobotState,
    applyRobotAnimations,
    triggerRobotReaction,
    initializeParticles,
    setupScrollAnimations,
    smoothScrollTo,
    createAnimation,
    destroy,
    optimizeForMobile,
    debounce,
} = animationManager;