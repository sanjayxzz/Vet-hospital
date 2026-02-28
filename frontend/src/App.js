import React, { useState, useEffect } from "react";
import "@/App.css";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import axios from "axios";
import { Toaster, toast } from "sonner";
import {
  Heart,
  Shield,
  Stethoscope,
  Scissors,
  FlaskConical,
  Siren,
  Sparkles,
  Home,
  Phone,
  Mail,
  MapPin,
  Clock,
  Users,
  Award,
  DollarSign,
  Menu,
  X,
  ChevronRight,
  Facebook,
  Instagram,
  Twitter,
  MessageCircle,
  Syringe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Paw Print SVG Component
const PawPrint = ({ className = "", style = {} }) => (
  <svg viewBox="0 0 100 100" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
    {/* Main pad */}
    <ellipse cx="50" cy="65" rx="22" ry="18" />
    {/* Top toe pads */}
    <ellipse cx="30" cy="35" rx="10" ry="12" />
    <ellipse cx="50" cy="25" rx="10" ry="12" />
    <ellipse cx="70" cy="35" rx="10" ry="12" />
    {/* Bottom toe pad */}
    <ellipse cx="50" cy="48" rx="8" ry="10" />
  </svg>
);

// Hero Paw Decorations Component
const HeroPawDecorations = () => {
  const pawPrints = [
    // Right side diagonal trail (going down-right)
    { top: '8%', right: '8%', size: 'paw-md', rotation: 25, opacity: 0.09, delay: 0 },
    { top: '18%', right: '5%', size: 'paw-sm', rotation: 30, opacity: 0.07, delay: 0.5 },
    { top: '28%', right: '12%', size: 'paw-lg', rotation: 20, opacity: 0.10, delay: 1 },
    { top: '42%', right: '6%', size: 'paw-md', rotation: 35, opacity: 0.08, delay: 1.5 },
    { top: '55%', right: '15%', size: 'paw-sm', rotation: 15, opacity: 0.09, delay: 2 },
    // Left side scattered
    { top: '65%', left: '3%', size: 'paw-sm', rotation: -20, opacity: 0.06, delay: 2.5 },
    { top: '78%', left: '8%', size: 'paw-md', rotation: -15, opacity: 0.08, delay: 3 },
    // Bottom area
    { bottom: '12%', right: '25%', size: 'paw-sm', rotation: 40, opacity: 0.07, delay: 3.5 },
    { bottom: '5%', right: '35%', size: 'paw-md', rotation: 25, opacity: 0.08, delay: 4 },
  ];

  return (
    <div className="paw-decoration absolute inset-0 overflow-hidden">
      {pawPrints.map((paw, index) => (
        <div
          key={index}
          className={`paw-print ${paw.size} ${index % 3 === 0 ? 'primary' : ''} paw-animate`}
          style={{
            top: paw.top,
            right: paw.right,
            left: paw.left,
            bottom: paw.bottom,
            opacity: paw.opacity,
            '--paw-rotation': `${paw.rotation}deg`,
            animationDelay: `${paw.delay}s`,
          }}
        >
          <PawPrint style={{ width: '100%', height: '100%' }} />
        </div>
      ))}
    </div>
  );
};

// Footer Paw Decorations Component
const FooterPawDecorations = () => {
  const pawPrints = [
    // Diagonal trail pattern like reference
    { top: '15%', left: '35%', size: 'paw-md', rotation: 30, delay: 0 },
    { top: '25%', left: '40%', size: 'paw-sm', rotation: 25, delay: 0.3 },
    { top: '35%', left: '38%', size: 'paw-md', rotation: 35, delay: 0.6 },
    { top: '50%', left: '42%', size: 'paw-sm', rotation: 20, delay: 0.9 },
    { top: '60%', left: '35%', size: 'paw-lg', rotation: 30, delay: 1.2 },
    { top: '72%', left: '40%', size: 'paw-md', rotation: 25, delay: 1.5 },
    { top: '82%', left: '32%', size: 'paw-sm', rotation: 35, delay: 1.8 },
    // Second trail
    { top: '45%', left: '48%', size: 'paw-sm', rotation: 28, delay: 2.1 },
    { top: '55%', left: '52%', size: 'paw-md', rotation: 32, delay: 2.4 },
  ];

  return (
    <div className="footer-paw-decoration absolute inset-0 overflow-hidden pointer-events-none">
      {pawPrints.map((paw, index) => (
        <div
          key={index}
          className={`paw-print ${paw.size} paw-animate`}
          style={{
            top: paw.top,
            left: paw.left,
            '--paw-rotation': `${paw.rotation}deg`,
            animationDelay: `${paw.delay}s`,
          }}
        >
          <PawPrint style={{ width: '100%', height: '100%' }} />
        </div>
      ))}
    </div>
  );
};

// Form validation schema
const appointmentSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  pet_type: z.string().min(1, "Please select a pet type"),
  service: z.string().min(1, "Please select a service"),
  preferred_date: z.string().min(1, "Please select a date"),
  message: z.string().optional(),
});

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, ease: "easeOut" },
};

const staggerContainer = {
  initial: {},
  whileInView: { transition: { staggerChildren: 0.1 } },
  viewport: { once: true },
};

// Services data
const services = [
  { icon: Stethoscope, title: "General Health Checkups", description: "Comprehensive wellness exams for your pets" },
  { icon: Syringe, title: "Vaccinations & Preventive Care", description: "Protect your pet from diseases" },
  { icon: Heart, title: "Surgical Procedures", description: "State-of-the-art surgical care" },
  { icon: Sparkles, title: "Dental Care", description: "Complete dental health services" },
  { icon: FlaskConical, title: "Diagnostics & Lab Testing", description: "Advanced diagnostic capabilities" },
  { icon: Siren, title: "Emergency & Critical Care", description: "24/7 emergency services available" },
  { icon: Scissors, title: "Grooming & Hygiene", description: "Professional grooming services" },
  { icon: Home, title: "Home Visit Consultation", description: "Veterinary care at your doorstep" },
];

// Features data
const features = [
  { icon: Users, title: "Experienced Veterinary Team", description: "Board-certified veterinarians with years of experience" },
  { icon: Award, title: "Modern Equipment", description: "Advanced diagnostics and treatment technology" },
  { icon: DollarSign, title: "Transparent Pricing", description: "Affordable care with no hidden costs" },
  { icon: Heart, title: "Compassionate Care", description: "Stress-free environment for your pets" },
];

// Contact info
const contactInfo = {
  address: "Renee Vet Hospital, 30-31, 1st Floor, B K Circle, Kothnur Main Rd, Opp. MedPlus, 8th Phase, J. P. Nagar, Kothnur, Bengaluru, Karnataka – 560076",
  phone: "+91 99720 36524",
  email: "info@reneevethospital.com",
  whatsapp: "919972036524",
  hours: "Open 24 Hours (24/7 Emergency Care Available)",
};

// Navbar Component
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <nav
      data-testid="navbar"
      className={`navbar ${scrolled ? "scrolled" : "bg-transparent"}`}
    >
      <div className="container-custom py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="#home" className="flex items-center gap-3" data-testid="logo">
            <img 
              src="https://customer-assets.emergentagent.com/job_paw-care-premium/artifacts/xdgebrrt_ChatGPT%20Image%20Feb%2024%2C%202026%2C%2012_06_51%20PM.png" 
              alt="Renee Vet Hospital Logo" 
              className="w-12 h-12 object-contain"
            />
            <span className="text-xl font-bold text-[#1A1A1A]" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Renee Vet Hospital
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-[#64748B] hover:text-[#1E5BBF] font-medium transition-colors duration-200"
                data-testid={`nav-${link.name.toLowerCase()}`}
              >
                {link.name}
              </a>
            ))}
            <a href="#appointment" data-testid="nav-book-appointment">
              <Button className="btn-primary">Book Appointment</Button>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-[#1A1A1A]" />
            ) : (
              <Menu className="w-6 h-6 text-[#1A1A1A]" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden mt-4 pb-4 border-t border-gray-100"
          >
            <div className="flex flex-col gap-4 pt-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-[#64748B] hover:text-[#1E5BBF] font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <a href="#appointment" onClick={() => setMobileMenuOpen(false)}>
                <Button className="btn-primary w-full">Book Appointment</Button>
              </a>
            </div>
          </motion.div>
        )}
      </div>
    </nav>
  );
};

// Hero Section
const HeroSection = () => {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-20 paw-pattern overflow-hidden"
      data-testid="hero-section"
    >
      {/* Decorative paw prints */}
      <HeroPawDecorations />
      
      {/* Decorative blobs */}
      <div className="absolute top-40 left-10 w-72 h-72 bg-[#4F86F7] rounded-full blur-[120px] opacity-20 animate-pulse-soft" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#1E5BBF] rounded-full blur-[150px] opacity-15 animate-pulse-soft" />

      <div className="container-custom relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <motion.div {...fadeInUp} className="text-left">
            <span className="inline-block px-4 py-2 bg-[#EAF2FF] text-[#1E5BBF] rounded-full text-sm font-medium mb-6">
              Trusted Veterinary Care
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1A1A1A] leading-tight mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Compassionate Care for{" "}
              <span className="gradient-text">Every Paw</span>
            </h1>
            <p className="text-lg text-[#64748B] mb-8 max-w-lg">
              Advanced veterinary care, preventive treatments, and emergency
              services for your beloved pets. We treat every pet like family.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#appointment" data-testid="hero-book-btn">
                <Button className="btn-primary flex items-center gap-2">
                  Book Appointment
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </a>
              <a href={`tel:${contactInfo.phone}`} data-testid="hero-call-btn">
                <Button className="btn-outline flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Call Now
                </Button>
              </a>
            </div>

            {/* Trust badges */}
            <div className="flex items-center gap-6 mt-10 pt-10 border-t border-gray-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-[#1E5BBF]">7+</div>
                <div className="text-sm text-[#64748B]">Years Experience</div>
              </div>
              <div className="w-px h-12 bg-gray-200" />
              <div className="text-center">
                <div className="text-2xl font-bold text-[#1E5BBF]">10K+</div>
                <div className="text-sm text-[#64748B]">Happy Pets</div>
              </div>
              <div className="w-px h-12 bg-gray-200" />
              <div className="text-center">
                <div className="text-2xl font-bold text-[#1E5BBF]">24/7</div>
                <div className="text-sm text-[#64748B]">Emergency Care</div>
              </div>
            </div>

            {/* Google Rating */}
            <div className="flex items-center gap-3 mt-6 bg-white rounded-full px-5 py-3 shadow-md w-fit">
              <div className="flex items-center gap-1">
                <span className="text-yellow-500 text-lg">★</span>
                <span className="font-bold text-[#1A1A1A]">4.2</span>
              </div>
              <div className="text-sm text-[#64748B]">Based on 392+ Google Reviews</div>
            </div>
          </motion.div>

          {/* Hero Visual Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative flex items-center justify-center"
          >
            {/* Yellow Blob Background */}
            <div className="absolute w-[380px] h-[450px] md:w-[420px] md:h-[500px] lg:w-[480px] lg:h-[560px]">
              <svg viewBox="0 0 400 480" className="w-full h-full" preserveAspectRatio="none">
                <path
                  d="M320,60 C380,100 400,180 390,260 C380,340 340,420 260,460 C180,500 80,480 40,400 C0,320 20,200 80,120 C140,40 260,20 320,60 Z"
                  fill="#F4C430"
                  opacity="0.9"
                />
              </svg>
              {/* Paw icon inside blob */}
              <div className="absolute top-[25%] left-[15%] opacity-30">
                <PawPrint className="w-12 h-12" style={{ fill: '#FFFFFF' }} />
              </div>
              <div className="absolute bottom-[20%] left-[10%] opacity-40">
                <PawPrint className="w-16 h-16" style={{ fill: '#FFFFFF' }} />
              </div>
            </div>

            {/* Main Doctor + Pet Image */}
            <div className="relative z-10 mt-4">
              <img
                src="https://customer-assets.emergentagent.com/job_paw-care-premium/artifacts/7axi0rdo_female-veterinarian-holding-happy-dog-600nw-2624687769.webp"
                alt="Veterinarian caring for pets"
                className="w-[320px] h-[400px] md:w-[360px] md:h-[450px] lg:w-[400px] lg:h-[500px] object-cover object-top rounded-3xl"
                data-testid="hero-image"
              />
            </div>

            {/* Floating Pet Circle 1 - Top Left (Dog) */}
            <div className="absolute top-0 md:top-4 left-0 md:-left-8 lg:-left-12 z-20 animate-float" style={{ animationDelay: '0s' }}>
              <div className="w-16 h-16 md:w-[72px] md:h-[72px] rounded-full border-4 border-white shadow-[0_10px_25px_rgba(0,0,0,0.08)] overflow-hidden bg-white">
                <img
                  src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&h=200&fit=crop&crop=face"
                  alt="Dog"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Floating Pet Circle 2 - Top Right (Cat) */}
            <div className="absolute top-8 md:top-12 right-0 md:-right-6 lg:-right-10 z-20 animate-float" style={{ animationDelay: '0.5s' }}>
              <div className="w-16 h-16 md:w-[72px] md:h-[72px] rounded-full border-4 border-white shadow-[0_10px_25px_rgba(0,0,0,0.08)] overflow-hidden bg-white">
                <img
                  src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=200&fit=crop&crop=face"
                  alt="Cat"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Floating Pet Circle 3 - Bottom Right (Golden Retriever) */}
            <div className="absolute bottom-16 md:bottom-20 right-0 md:-right-4 lg:-right-8 z-20 animate-float" style={{ animationDelay: '1s' }}>
              <div className="w-16 h-16 md:w-[72px] md:h-[72px] rounded-full border-4 border-white shadow-[0_10px_25px_rgba(0,0,0,0.08)] overflow-hidden bg-white">
                <img
                  src="https://images.unsplash.com/photo-1552053831-71594a27632d?w=200&h=200&fit=crop&crop=face"
                  alt="Golden Retriever"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Decorative Paw Prints around blob */}
            <div className="absolute -top-4 left-1/4 opacity-[0.15]">
              <PawPrint className="w-8 h-8" style={{ fill: '#4F86F7', transform: 'rotate(-15deg)' }} />
            </div>
            <div className="absolute top-1/3 -left-8 opacity-[0.12] hidden lg:block">
              <PawPrint className="w-10 h-10" style={{ fill: '#4F86F7', transform: 'rotate(20deg)' }} />
            </div>
            <div className="absolute bottom-12 -left-4 opacity-[0.18] hidden md:block">
              <PawPrint className="w-7 h-7" style={{ fill: '#4F86F7', transform: 'rotate(-25deg)' }} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// Google Reviews Section
const GoogleReviewsSection = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  
  const reviews = [
    {
      name: "Sapna B",
      rating: 5,
      text: "Dr. Varun and the team provide exceptional care. The 24/7 availability gives complete peace of mind. My pet always receives compassionate and professional treatment.",
      avatar: "https://images.unsplash.com/photo-1519619213474-27d00cb019cb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBwdXBweSUyMGZhY2UlMjBwb3J0cmFpdHxlbnwwfHx8fDE3NzIyNzc0MDB8MA&ixlib=rb-4.1.0&q=85"
    },
    {
      name: "Thanga D",
      rating: 5,
      text: "Outstanding service and genuine love for animals. The doctors explain everything clearly and handle pets with extreme patience and care.",
      avatar: "https://images.unsplash.com/photo-1549308423-a9b1b61cd4b1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjh8MHwxfHNlYXJjaHwyfHxiZWFnbGUlMjBkb2clMjBmYWNlJTIwcG9ydHJhaXR8ZW58MHx8fHwxNzcyMjc3NDAxfDA&ixlib=rb-4.1.0&q=85"
    },
    {
      name: "Devika N",
      rating: 5,
      text: "Clean facility, knowledgeable staff, and quick response during emergencies. Highly recommended for pet parents in Bangalore.",
      avatar: "https://images.unsplash.com/photo-1643435690300-a7af818ea471?w=200&h=200&fit=crop&crop=face"
    }
  ];

  return (
    <section className="py-20 bg-[#EAF2FF] relative overflow-hidden" data-testid="google-reviews-section">
      {/* Faint paw pattern background */}
      <div className="absolute inset-0 paw-pattern opacity-50" />
      
      <div className="container-custom relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-12"
        >
          {/* Left side - Title */}
          <div className="flex items-start gap-4">
            {/* Google Icon */}
            <div className="w-12 h-12 flex-shrink-0">
              <svg viewBox="0 0 24 24" className="w-full h-full">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Google Reviews
              </h2>
              <p className="text-[#64748B] text-base md:text-lg">
                Trusted by thousands of happy pet parents
              </p>
            </div>
          </div>

          {/* Right side - Rating Badge */}
          <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-full shadow-lg border border-[#EAF2FF] hover:shadow-xl transition-shadow duration-300">
            <span className="text-yellow-500 text-xl">★</span>
            <span className="text-2xl font-bold text-[#1A1A1A]">4.9</span>
            <div className="w-6 h-6">
              <svg viewBox="0 0 24 24" className="w-full h-full">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            </div>
            <span className="text-[#64748B] text-sm font-medium">1k+ Ratings</span>
          </div>
        </motion.div>

        {/* Review Cards */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="whileInView"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-6"
        >
          {reviews.map((review, index) => (
            <motion.div
              key={index}
              variants={fadeInUp}
              className="bg-white rounded-2xl p-8 shadow-[0_15px_35px_rgba(30,91,191,0.08)] hover:-translate-y-1.5 transition-transform duration-300"
              data-testid={`review-card-${index}`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  {/* Avatar - Dog Image */}
                  <div className="w-14 h-14 rounded-full overflow-hidden border-[3px] border-white shadow-[0_6px_18px_rgba(30,91,191,0.15)] flex-shrink-0">
                    <img 
                      src={review.avatar}
                      alt={`${review.name}'s pet`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Name */}
                  <span className="font-semibold text-[#1A1A1A]">{review.name}</span>
                </div>
                {/* Star Badge */}
                <div className="flex items-center gap-1 bg-[#EAF2FF] px-3 py-1.5 rounded-full">
                  <span className="text-yellow-500 text-sm">★</span>
                  <span className="text-sm font-medium text-[#1A1A1A]">{review.rating}</span>
                </div>
              </div>
              
              {/* Review Text */}
              <p className="text-[#64748B] leading-relaxed text-[15px]">
                "{review.text}"
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Slider Dots */}
        <div className="flex justify-center gap-2 mt-10">
          <button
            onClick={() => setActiveSlide(0)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              activeSlide === 0 ? 'bg-[#1E5BBF] w-8' : 'bg-[#4F86F7] opacity-50'
            }`}
            aria-label="Slide 1"
          />
          <button
            onClick={() => setActiveSlide(1)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              activeSlide === 1 ? 'bg-[#1E5BBF] w-8' : 'bg-[#4F86F7] opacity-50'
            }`}
            aria-label="Slide 2"
          />
        </div>
      </div>
    </section>
  );
};

// About Section
const AboutSection = () => {
  return (
    <section id="about" className="py-20 md:py-32 bg-white" data-testid="about-section">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="rounded-3xl overflow-hidden shadow-xl">
              <img
                src="https://customer-assets.emergentagent.com/job_paw-care-premium/artifacts/hp2igy0n_2020-05-02.webp"
                alt="Renee Vet Hospital veterinary team caring for pets"
                className="w-full h-[450px] object-cover"
                data-testid="about-image"
              />
            </div>
            {/* Decorative element */}
            <div className="absolute -z-10 -bottom-4 -right-4 w-full h-full rounded-3xl bg-[#EAF2FF]" />
          </motion.div>

          {/* Content */}
          <motion.div {...fadeInUp}>
            <span className="inline-block px-4 py-2 bg-[#EAF2FF] text-[#1E5BBF] rounded-full text-sm font-medium mb-6">
              About Us
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1A1A1A] mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
              About Renee Vet Hospital
            </h2>
            <p className="text-[#64748B] text-lg leading-relaxed mb-6">
              At Renee Vet Hospital, we combine advanced medical expertise with
              genuine compassion. Our experienced veterinary team provides
              comprehensive healthcare for dogs, cats, and small animals in a
              safe and stress-free environment.
            </p>
            <p className="text-[#64748B] text-lg leading-relaxed mb-8">
              We treat every pet like family. From routine checkups to complex
              surgeries, we're committed to providing the highest standard of
              veterinary care with transparency and love.
            </p>
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#EAF2FF] flex items-center justify-center">
                  <Award className="w-6 h-6 text-[#1E5BBF]" />
                </div>
                <div>
                  <div className="font-semibold text-[#1A1A1A]">Licensed</div>
                  <div className="text-sm text-[#64748B]">Professionals</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#EAF2FF] flex items-center justify-center">
                  <Heart className="w-6 h-6 text-[#1E5BBF]" />
                </div>
                <div>
                  <div className="font-semibold text-[#1A1A1A]">Pet-Focused</div>
                  <div className="text-sm text-[#64748B]">Approach</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// Services Section
const ServicesSection = () => {
  return (
    <section id="services" className="py-20 md:py-32 bg-[#F8FAFC]" data-testid="services-section">
      <div className="container-custom">
        {/* Header */}
        <motion.div {...fadeInUp} className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-[#EAF2FF] text-[#1E5BBF] rounded-full text-sm font-medium mb-6">
            What We Offer
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1A1A1A] mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Our Veterinary Services
          </h2>
          <p className="text-[#64748B] text-lg max-w-2xl mx-auto">
            Comprehensive care for your beloved pets, from routine checkups to
            specialized treatments.
          </p>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="whileInView"
          viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {services.map((service, index) => (
            <motion.div
              key={index}
              variants={fadeInUp}
              className="service-card group"
              data-testid={`service-card-${index}`}
            >
              <div className="icon-wrapper">
                <service.icon className="w-7 h-7 text-[#1E5BBF]" />
              </div>
              <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
                {service.title}
              </h3>
              <p className="text-[#64748B] text-sm">{service.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// Why Choose Us Section - Orbital Design
const WhyChooseUsSection = () => {
  return (
    <section className="py-20 md:py-28 bg-gradient-to-b from-[#FAFCFF] to-white relative overflow-hidden" data-testid="why-choose-us-section">
      {/* Subtle paw pattern */}
      <div className="absolute inset-0 paw-pattern opacity-20" />
      
      <div className="container-custom relative z-10">
        {/* Header - Centered */}
        <motion.div {...fadeInUp} className="text-center mb-14 md:mb-20">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1A1A1A] mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Why Choose Renee Vet Hospital?
          </h2>
          <p className="text-[#64748B] text-base md:text-lg max-w-xl mx-auto mb-8">
            We're committed to giving your pets extraordinary care with love and modern facilities.
          </p>
          
          {/* Pill Badges */}
          <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-gray-100">
              <span className="text-yellow-500 text-lg">★</span>
              <span className="font-bold text-[#1A1A1A]">4.2</span>
              <svg viewBox="0 0 24 24" className="w-5 h-5">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-[#1A1A1A] text-sm font-medium">392+ Ratings</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-gray-100">
              <span className="font-bold text-[#1A1A1A]">10K+</span>
              <span className="text-[#1A1A1A] text-sm font-medium">Happy Pet Parents</span>
            </div>
          </div>
        </motion.div>

        {/* Main Content - 50/50 Split */}
        <div className="grid lg:grid-cols-2 gap-8 items-center max-w-5xl mx-auto">
          
          {/* Left Side - Orbital Layout */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex justify-center"
          >
            <div className="relative" style={{ width: '380px', height: '380px' }}>
              {/* Dotted Circle - Perfectly centered */}
              <div 
                className="absolute border-2 border-dashed border-[#4F86F7]/40 rounded-full"
                style={{
                  width: '280px',
                  height: '280px',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)'
                }}
              />
              
              {/* Center - Dog with Blue Blob - Perfectly centered */}
              <div 
                className="absolute z-10"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)'
                }}
              >
                {/* Blue blob background */}
                <div 
                  className="absolute bg-gradient-to-b from-[#1E5BBF] to-[#164A99]"
                  style={{
                    width: '140px',
                    height: '180px',
                    borderRadius: '50% 50% 50% 50% / 45% 45% 55% 55%',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)'
                  }}
                />
                
                {/* Dog Image */}
                <div 
                  className="relative overflow-hidden"
                  style={{
                    width: '130px',
                    height: '170px',
                    borderRadius: '50% 50% 50% 50% / 45% 45% 55% 55%'
                  }}
                >
                  <img
                    src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&h=280&fit=crop&crop=face"
                    alt="Cute dog"
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Curved text below */}
                <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                  <p className="text-[#1E5BBF] font-medium text-sm italic tracking-wide" style={{ fontFamily: 'Georgia, serif' }}>
                    And Lots of Love
                  </p>
                </div>
              </div>

              {/* Orbit Item - Top (12 o'clock) - Exactly centered horizontally */}
              <div 
                className="absolute flex flex-col items-center"
                style={{
                  left: '50%',
                  top: '0',
                  transform: 'translateX(-50%)'
                }}
              >
                <div className="w-14 h-14 bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-xl flex items-center justify-center shadow-sm">
                  <Users className="w-6 h-6 text-[#D97706]" />
                </div>
                <p className="text-xs text-center text-[#1A1A1A] font-medium mt-2 leading-tight">Experienced<br/>Veterinary Team</p>
              </div>

              {/* Orbit Item - Right (3 o'clock) - Exactly centered vertically */}
              <div 
                className="absolute flex flex-col items-center"
                style={{
                  right: '0',
                  top: '50%',
                  transform: 'translateY(-50%)'
                }}
              >
                <div className="w-14 h-14 bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-xl flex items-center justify-center shadow-sm">
                  <Award className="w-6 h-6 text-[#D97706]" />
                </div>
                <p className="text-xs text-center text-[#1A1A1A] font-medium mt-2 leading-tight">Modern<br/>Equipment</p>
              </div>

              {/* Orbit Item - Bottom (6 o'clock) - Exactly centered horizontally */}
              <div 
                className="absolute flex flex-col items-center"
                style={{
                  left: '50%',
                  bottom: '0',
                  transform: 'translateX(-50%)'
                }}
              >
                <div className="w-14 h-14 bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-xl flex items-center justify-center shadow-sm">
                  <Heart className="w-6 h-6 text-[#D97706]" />
                </div>
                <p className="text-xs text-center text-[#1A1A1A] font-medium mt-2 leading-tight">Compassionate<br/>Care</p>
              </div>

              {/* Orbit Item - Left (9 o'clock) - Exactly centered vertically */}
              <div 
                className="absolute flex flex-col items-center"
                style={{
                  left: '0',
                  top: '50%',
                  transform: 'translateY(-50%)'
                }}
              >
                <div className="w-14 h-14 bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-xl flex items-center justify-center shadow-sm">
                  <DollarSign className="w-6 h-6 text-[#D97706]" />
                </div>
                <p className="text-xs text-center text-[#1A1A1A] font-medium mt-2 leading-tight">Transparent<br/>Pricing</p>
              </div>
            </div>
          </motion.div>

          {/* Right Side - Tilted Info Cards */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative flex justify-center lg:justify-start"
          >
            {/* Decorative paw print - behind cards */}
            <div className="absolute top-4 right-12 opacity-10 hidden lg:block z-0">
              <PawPrint className="w-20 h-20" style={{ fill: '#4F86F7' }} />
            </div>

            <div className="flex flex-col gap-6 relative z-10" style={{ width: '320px' }}>
              {/* Card 1 - Yellow, slight tilt */}
              <div className="relative flex items-center gap-4">
                <div className="w-3 h-3 rounded-full border-2 border-[#1E5BBF] bg-white flex-shrink-0" />
                <div 
                  className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl px-5 py-4 shadow-[0_6px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_28px_rgba(0,0,0,0.08)] transition-all duration-300 flex-1"
                  style={{ transform: 'rotate(-2deg)' }}
                >
                  <p className="text-[#1A1A1A] text-sm leading-relaxed">
                    We provide <span className="font-bold">advanced medical treatment 24/7</span>
                  </p>
                </div>
              </div>

              {/* Card 2 - Blue, opposite tilt */}
              <div className="relative flex items-center gap-4">
                <div className="w-3 h-3 rounded-full border-2 border-[#1E5BBF] bg-white flex-shrink-0" />
                <div 
                  className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl px-5 py-4 shadow-[0_6px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_28px_rgba(0,0,0,0.08)] transition-all duration-300 flex-1"
                  style={{ transform: 'rotate(2deg)' }}
                >
                  <p className="text-[#1A1A1A] text-sm leading-relaxed">
                    We are equipped with the <span className="font-bold">Best State-of-the-art facilities</span>
                  </p>
                </div>
              </div>

              {/* Card 3 - Yellow, slight tilt */}
              <div className="relative flex items-center gap-4">
                <div className="w-3 h-3 rounded-full border-2 border-[#1E5BBF] bg-white flex-shrink-0" />
                <div 
                  className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl px-5 py-4 shadow-[0_6px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_28px_rgba(0,0,0,0.08)] transition-all duration-300 flex-1"
                  style={{ transform: 'rotate(-1deg)' }}
                >
                  <p className="text-[#1A1A1A] text-sm leading-relaxed">
                    Diagnose and treat a <span className="font-bold">wide range of health conditions</span>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// Appointment Form Section
const AppointmentSection = () => {
  const [date, setDate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(appointmentSchema),
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await axios.post(`${API}/appointments`, data);
      toast.success("Appointment booked successfully! We'll contact you soon.");
      reset();
      setDate(null);
    } catch (error) {
      toast.error("Failed to book appointment. Please try again.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="appointment" className="py-16 md:py-24 bg-gradient-to-b from-white to-[#F5F9FF] relative overflow-hidden" data-testid="appointment-section">
      <div className="container-custom">
        {/* Header - Left aligned on desktop */}
        <motion.div {...fadeInUp} className="text-center lg:text-left mb-10 lg:ml-[35%]">
          <span className="inline-block px-4 py-2 bg-[#EAF2FF] text-[#1E5BBF] rounded-full text-sm font-medium mb-5">
            Get Started
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1A1A1A] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Book an Appointment Today
          </h2>
          <p className="text-[#64748B] text-base md:text-lg">
            Fill out the form below and we'll get back to you shortly.
          </p>
        </motion.div>

        {/* Main Content - Dog and Form side by side */}
        <div className="flex flex-col lg:flex-row items-stretch">
          
          {/* Left Side - Dog Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative lg:w-[35%] flex flex-col items-center lg:items-start"
          >
            {/* Light blue blob background */}
            <div className="absolute w-[300px] h-[400px] md:w-[350px] md:h-[480px] bg-[#E8F1FC] rounded-[50%_50%_50%_50%/40%_40%_60%_60%] -z-10 left-1/2 lg:left-0 transform -translate-x-1/2 lg:translate-x-0 lg:-left-8 top-0" />
            
            {/* Dog Image */}
            <img
              src="https://customer-assets.emergentagent.com/job_paw-care-premium/artifacts/iji2itkk_ChatGPT%20Image%20Feb%2028%2C%202026%2C%2005_16_11%20PM.png"
              alt="Happy singing dog with microphone"
              className="w-[280px] h-[380px] md:w-[320px] md:h-[440px] lg:w-[360px] lg:h-[480px] object-contain relative z-10"
            />
          </motion.div>

          {/* Right Side - Appointment Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:w-[65%] w-full mt-8 lg:mt-0 lg:pl-8"
          >
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
              data-testid="appointment-form"
            >
              <div className="grid md:grid-cols-2 gap-5">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Full Name *
                  </label>
                  <Input
                    {...register("full_name")}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:border-[#1E5BBF] focus:ring-2 focus:ring-[#1E5BBF]/20 transition-all"
                    data-testid="input-full-name"
                  />
                  {errors.full_name && (
                    <p className="text-red-500 text-sm mt-1">{errors.full_name.message}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Phone Number *
                  </label>
                  <Input
                    {...register("phone")}
                    placeholder="+91 99720 36524"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:border-[#1E5BBF] focus:ring-2 focus:ring-[#1E5BBF]/20 transition-all"
                    data-testid="input-phone"
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                  )}
                </div>

                {/* Pet Type */}
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Pet Type *
                  </label>
                  <Select onValueChange={(value) => setValue("pet_type", value)}>
                    <SelectTrigger className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white h-auto" data-testid="select-pet-type">
                      <SelectValue placeholder="Select pet type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dog">Dog</SelectItem>
                      <SelectItem value="cat">Cat</SelectItem>
                      <SelectItem value="bird">Bird</SelectItem>
                      <SelectItem value="rabbit">Rabbit</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.pet_type && (
                    <p className="text-red-500 text-sm mt-1">{errors.pet_type.message}</p>
                  )}
                </div>

                {/* Service */}
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Service Required *
                  </label>
                  <Select onValueChange={(value) => setValue("service", value)}>
                    <SelectTrigger className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white h-auto" data-testid="select-service">
                      <SelectValue placeholder="Select service" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="checkup">General Health Checkup</SelectItem>
                      <SelectItem value="vaccination">Vaccination</SelectItem>
                      <SelectItem value="surgery">Surgery</SelectItem>
                      <SelectItem value="dental">Dental Care</SelectItem>
                      <SelectItem value="diagnostics">Diagnostics</SelectItem>
                      <SelectItem value="emergency">Emergency Care</SelectItem>
                      <SelectItem value="grooming">Grooming</SelectItem>
                      <SelectItem value="homevisit">Home Visit</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.service && (
                    <p className="text-red-500 text-sm mt-1">{errors.service.message}</p>
                  )}
                </div>

                {/* Date */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Preferred Date *
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white justify-start text-left font-normal h-auto hover:bg-gray-50"
                        data-testid="select-date"
                      >
                        <Clock className="mr-2 h-4 w-4 text-gray-400" />
                        <span className={date ? "text-[#1A1A1A]" : "text-gray-400"}>
                          {date ? format(date, "PPP") : "Pick a date"}
                        </span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(selectedDate) => {
                          if (selectedDate) {
                            setDate(selectedDate);
                            setValue("preferred_date", format(selectedDate, "yyyy-MM-dd"), { shouldValidate: true });
                          }
                        }}
                        disabled={(d) => {
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          return d < today;
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.preferred_date && (
                    <p className="text-red-500 text-sm mt-1">{errors.preferred_date.message}</p>
                  )}
                </div>

                {/* Message */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Additional Message
                  </label>
                  <Textarea
                    {...register("message")}
                    placeholder="Tell us about your pet or any specific concerns..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white min-h-[100px] focus:border-[#1E5BBF] focus:ring-2 focus:ring-[#1E5BBF]/20 transition-all resize-none"
                    data-testid="input-message"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full md:w-auto md:px-10 bg-[#1E5BBF] hover:bg-[#164A99] text-white py-3 rounded-full font-medium transition-colors text-base"
                disabled={isSubmitting}
                data-testid="submit-appointment"
              >
                {isSubmitting ? "Submitting..." : "Submit Appointment"}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// Contact Section
const ContactSection = () => {
  return (
    <section id="contact" className="py-20 md:py-32 bg-[#F8FAFC]" data-testid="contact-section">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <motion.div {...fadeInUp}>
            <span className="inline-block px-4 py-2 bg-[#EAF2FF] text-[#1E5BBF] rounded-full text-sm font-medium mb-6">
              Get In Touch
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1A1A1A] mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Contact Us
            </h2>
            <p className="text-[#64748B] text-lg mb-8">
              Have questions? We're here to help. Reach out to us through any of
              the following channels.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#EAF2FF] flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-[#1E5BBF]" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#1A1A1A] mb-1">Address</h4>
                  <p className="text-[#64748B]">{contactInfo.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#EAF2FF] flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6 text-[#1E5BBF]" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#1A1A1A] mb-1">Phone</h4>
                  <a href={`tel:${contactInfo.phone}`} className="text-[#1E5BBF] hover:underline">
                    {contactInfo.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#EAF2FF] flex items-center justify-center flex-shrink-0">
                  <Mail className="w-6 h-6 text-[#1E5BBF]" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#1A1A1A] mb-1">Email</h4>
                  <a href={`mailto:${contactInfo.email}`} className="text-[#1E5BBF] hover:underline">
                    {contactInfo.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#EAF2FF] flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-[#1E5BBF]" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#1A1A1A] mb-1">Working Hours</h4>
                  <p className="text-[#64748B]">{contactInfo.hours}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-3xl overflow-hidden shadow-xl h-[400px] lg:h-full min-h-[400px]"
          >
            <iframe
              src="https://maps.google.com/maps?q=veterinary+clinic&t=&z=13&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Clinic Location"
              data-testid="google-map"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// Footer
const Footer = () => {
  const quickLinks = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
    { name: "Contact", href: "#contact" },
  ];

  const serviceLinks = [
    "General Checkups",
    "Vaccinations",
    "Surgery",
    "Emergency Care",
  ];

  return (
    <footer className="bg-[#1E5BBF] text-white py-16 relative overflow-hidden" data-testid="footer">
      {/* Decorative paw prints */}
      <FooterPawDecorations />
      
      <div className="container-custom relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <img 
                src="https://customer-assets.emergentagent.com/job_paw-care-premium/artifacts/xdgebrrt_ChatGPT%20Image%20Feb%2024%2C%202026%2C%2012_06_51%20PM.png" 
                alt="Renee Vet Hospital Logo" 
                className="w-12 h-12 object-contain bg-white rounded-xl p-1"
              />
              <span className="text-xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Renee Vet Hospital
              </span>
            </div>
            <p className="text-white/80 text-sm leading-relaxed">
              Providing compassionate veterinary care for your beloved pets
              since 2018.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="footer-link text-sm">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-lg mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Services
            </h4>
            <ul className="space-y-3">
              {serviceLinks.map((service) => (
                <li key={service}>
                  <span className="text-white/80 text-sm">{service}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-lg mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Contact Info
            </h4>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{contactInfo.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>{contactInfo.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span>{contactInfo.email}</span>
              </li>
            </ul>

            {/* Social Icons */}
            <div className="flex gap-4 mt-6">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="social-facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="social-instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="social-twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/20 mt-12 pt-8 text-center">
          <p className="text-white/80 text-sm">
            © 2026 Renee Vet Hospital. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

// WhatsApp Button
const WhatsAppButton = () => {
  return (
    <a
      href={`https://wa.me/${contactInfo.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-btn"
      data-testid="whatsapp-button"
    >
      <img 
        src="https://customer-assets.emergentagent.com/job_paw-care-premium/artifacts/8n14cgej_WhatsApp_icon.png" 
        alt="WhatsApp" 
        className="w-full h-full object-contain"
      />
    </a>
  );
};

// Main App Component
function App() {
  return (
    <>
      <Toaster position="top-center" richColors />
      <Navbar />
      <main>
        <HeroSection />
        <GoogleReviewsSection />
        <AboutSection />
        <ServicesSection />
        <WhyChooseUsSection />
        <AppointmentSection />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

export default App;
