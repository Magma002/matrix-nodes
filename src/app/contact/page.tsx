'use client';

import React, { useState } from 'react';
import PageWrapper from '@/components/ui/PageWrapper';
import Button from '@/components/ui/Button';

const ContactPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
        priority: 'medium'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log('Form submitted:', formData);
        setIsSubmitting(false);
        
        // Reset form
        setFormData({
            name: '',
            email: '',
            subject: '',
            message: '',
            priority: 'medium'
        });
    };

    const contactMethods = [
        {
            icon: 'fas fa-envelope',
            title: 'Email Support',
            description: 'Get help via email',
            contact: 'support@novanodes.com',
            response: 'Response within 4 hours',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            icon: 'fas fa-comments',
            title: 'Live Chat',
            description: '24/7 instant support',
            contact: 'Available in dashboard',
            response: 'Instant response',
            color: 'from-green-500 to-emerald-500'
        },
        {
            icon: 'fab fa-discord',
            title: 'Discord Community',
            description: 'Join our community',
            contact: 'discord.gg/novanodes',
            response: 'Community support',
            color: 'from-purple-500 to-indigo-500'
        },
        {
            icon: 'fas fa-phone',
            title: 'Emergency Line',
            description: 'Critical issues only',
            contact: '+1 (555) 123-4567',
            response: 'Immediate response',
            color: 'from-red-500 to-pink-500'
        }
    ];

    const offices = [
        {
            city: 'New York',
            country: 'United States',
            address: '350 Fifth Avenue, Suite 7600',
            timezone: 'EST (UTC-5)',
            phone: '+1 (212) 555-0123'
        },
        {
            city: 'London',
            country: 'United Kingdom',
            address: '1 Canada Square, Canary Wharf',
            timezone: 'GMT (UTC+0)',
            phone: '+44 20 7946 0958'
        },
        {
            city: 'Tokyo',
            country: 'Japan',
            address: '2-7-2 Marunouchi, Chiyoda City',
            timezone: 'JST (UTC+9)',
            phone: '+81 3-6273-4000'
        },
        {
            city: 'Sydney',
            country: 'Australia',
            address: 'Level 42, 25 Martin Place',
            timezone: 'AEDT (UTC+11)',
            phone: '+61 2 9374 4000'
        },
        {
            city: 'Frankfurt',
            country: 'Germany',
            address: 'Taunusanlage 12, 60325',
            timezone: 'CET (UTC+1)',
            phone: '+49 69 7104 0'
        },
        {
            city: 'Mumbai',
            country: 'India',
            address: 'Bandra Kurla Complex, G Block',
            timezone: 'IST (UTC+5:30)',
            phone: '+91 22 6742 0000',
            serverInfo: {
                name: 'India-Mumbai-1',
                processor: 'Intel Xeon E-2386G',
                status: 'Online',
                latency: '465ms'
            }
        }
    ];

    const faqs = [
        {
            question: 'How quickly can I get my server online?',
            answer: 'Most servers are deployed within 60 seconds of payment confirmation. Complex configurations may take up to 5 minutes.'
        },
        {
            question: 'Do you offer 24/7 support?',
            answer: 'Yes! Our support team is available 24/7 via live chat, email, and our emergency phone line for critical issues.'
        },
        {
            question: 'Can I upgrade my server resources?',
            answer: 'Absolutely! You can upgrade RAM, CPU, storage, and player slots at any time through your dashboard.'
        },
        {
            question: 'What payment methods do you accept?',
            answer: 'We accept all major credit cards, PayPal, cryptocurrency, and bank transfers for enterprise customers.'
        }
    ];

    return (
        <PageWrapper currentPage="contact">
            {/* Hero Section */}
            <section className="relative pt-32 pb-20 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-2 mb-6">
                            <i className="fas fa-envelope text-green-400" />
                            <span className="text-green-400 font-medium">Get in Touch</span>
                        </div>
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 font-display">
                            Contact Our
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-400"> Expert Team</span>
                        </h1>
                        <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                            Need help with your servers? Have questions about our services? Our expert support team 
                            is here to help you 24/7 with any questions or technical issues.
                        </p>
                    </div>
                </div>
            </section>

            {/* Contact Methods */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 font-display">
                            Multiple Ways to Reach Us
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            Choose the contact method that works best for you. We're here to help!
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {contactMethods.map((method, index) => (
                            <div key={index} className="glass glass-hover rounded-xl p-6 text-center">
                                <div className={`w-16 h-16 bg-gradient-to-r ${method.color} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                                    <i className={`${method.icon} text-white text-2xl`} />
                                </div>
                                <h3 className="text-xl font-semibold text-white mb-2">
                                    {method.title}
                                </h3>
                                <p className="text-gray-400 text-sm mb-3">
                                    {method.description}
                                </p>
                                <div className="text-blue-400 font-medium mb-2">
                                    {method.contact}
                                </div>
                                <div className="text-gray-500 text-xs">
                                    {method.response}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Form */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12">
                        {/* Form */}
                        <div>
                            <div className="glass rounded-xl p-8">
                                <h2 className="text-3xl font-bold text-white mb-6 font-display">
                                    Send us a Message
                                </h2>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Full Name *
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                                                placeholder="Your full name"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Email Address *
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                                                placeholder="your@email.com"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Subject *
                                            </label>
                                            <input
                                                type="text"
                                                name="subject"
                                                value={formData.subject}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                                                placeholder="What's this about?"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Priority
                                            </label>
                                            <select
                                                name="priority"
                                                value={formData.priority}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                                            >
                                                <option value="low">Low</option>
                                                <option value="medium">Medium</option>
                                                <option value="high">High</option>
                                                <option value="urgent">Urgent</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Message *
                                        </label>
                                        <textarea
                                            name="message"
                                            value={formData.message}
                                            onChange={handleInputChange}
                                            required
                                            rows={6}
                                            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                                            placeholder="Tell us how we can help you..."
                                        />
                                    </div>

                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        loading={isSubmitting}
                                        className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500"
                                    >
                                        <i className="fas fa-paper-plane mr-2" />
                                        Send Message
                                    </Button>
                                </form>
                            </div>
                        </div>

                        {/* Office Locations */}
                        <div>
                            <h2 className="text-3xl font-bold text-white mb-6 font-display">
                                Our Global Offices
                            </h2>
                            <div className="space-y-6">
                                {offices.map((office, index) => (
                                    <div key={index} className="glass rounded-xl p-6">
                                        <div className="flex items-start space-x-4">
                                            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <i className="fas fa-map-marker-alt text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-semibold text-white mb-1">
                                                    {office.city}, {office.country}
                                                </h3>
                                                <p className="text-gray-400 mb-2">
                                                    {office.address}
                                                </p>
                                                <div className="space-y-1 text-sm">
                                                    <div className="text-gray-300">
                                                        <i className="fas fa-clock mr-2 text-blue-400" />
                                                        {office.timezone}
                                                    </div>
                                                    <div className="text-gray-300">
                                                        <i className="fas fa-phone mr-2 text-green-400" />
                                                        {office.phone}
                                                    </div>
                                                    {office.serverInfo && (
                                                        <>
                                                            <div className="text-gray-300">
                                                                <i className="fas fa-server mr-2 text-purple-400" />
                                                                {office.serverInfo.processor}
                                                            </div>
                                                            <div className="flex items-center space-x-4 mt-2">
                                                                <div className="flex items-center space-x-1">
                                                                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                                                    <span className="text-green-400 text-xs">{office.serverInfo.status}</span>
                                                                </div>
                                                                <div className="text-orange-400 text-xs">
                                                                    <i className="fas fa-wifi mr-1" />
                                                                    {office.serverInfo.latency}
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 font-display">
                            Frequently Asked Questions
                        </h2>
                        <p className="text-xl text-gray-400">
                            Quick answers to common questions
                        </p>
                    </div>

                    <div className="space-y-6">
                        {faqs.map((faq, index) => (
                            <div key={index} className="glass rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-white mb-3">
                                    {faq.question}
                                </h3>
                                <p className="text-gray-300 leading-relaxed">
                                    {faq.answer}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Emergency Contact */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="glass glass-hover rounded-2xl p-12 border border-red-500/20">
                        <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-6">
                            <i className="fas fa-exclamation-triangle text-white text-2xl" />
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 font-display">
                            Emergency Support
                        </h2>
                        <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                            Experiencing a critical server outage? Our emergency support line is available 24/7 
                            for urgent issues that affect your business operations.
                        </p>
                        <a 
                            href="tel:+15551234567"
                            className="inline-flex items-center space-x-2 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white px-8 py-4 rounded-xl font-medium transition-all duration-300"
                        >
                            <i className="fas fa-phone" />
                            <span>Call Emergency Line</span>
                        </a>
                    </div>
                </div>
            </section>
        </PageWrapper>
    );
};

export default ContactPage;