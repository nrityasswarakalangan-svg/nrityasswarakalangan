import React from 'react'
import usePageTitle from '../hooks/usePageTitle'
import { useSiteMedia } from '../context/SiteMedia'

export default function About() {
  usePageTitle('About Us')
  const { guru } = useSiteMedia()
  return (
    <section className="section container">
      <h1 className="mainHeadline">About Us</h1>
      {/*  <div className="shloka-banner">
        <p className="sanskrit">“यतो भावस्ततो रसः”</p>
      </div>
      */}
      <div className="two-col fade-up">
        <div className="ornamental-card">
          <h2>Our Mission</h2>
          <p>Preserve, practice, and pass on the classical arts with rigour, grace, and humility.</p>
          <h2>Values</h2>
          <ul>
            <li>To impart authentic Bharatanatyam training rooted in the Guru–Shishya Parampara.</li>
            <li>To provide structured classical dance education from beginner to advanced levels.</li>
            <li>To develop artistic expression, creativity, confidence and discipline.</li>
            <li>To provide meaningful performance opportunities through cultural festivals, competitions and artistic productions.</li>
            <li>To promote Indian art and culture across generations and beyond geographical boundaries.</li>
            <li>To nurture every student's individual artistic journey.</li>
            <li>Community &amp; culture</li>
          </ul>
          <blockquote className="guru-quote">
            “Art is sadhana — everyday practice with a compassionate heart.”
          </blockquote>
        </div>
        <div className="profile guru-profile ornate ornamental-card">
  {/* 1. Guru logo / portrait */}
  <div className="guru-logo">
    <div className="profile-img placeholder" role="img" aria-label="Guru portrait"></div>
  </div>

  {/* 2. Guru name */}
  <div className="guru-name">
    <h2><small>Guru Mrs. Gowrri Pras. Taval</small></h2>
    <h3><small>MFA in Bharatanatyam | Classical Dancer | Performer | Choreographer | Guru</small></h3>
    <small>Founder & Director – Nrityasswara Kalaangan School of Dance</small>
  </div>

  {/* 3. Guru description */}
  <div className="guru-description">
    <p>Mrs. Gowrri Pras. Taval is an accomplished Bharatanatyam artist, choreographer and dedicated educator with over 15 years of experience in the field of Indian classical dance.</p>
    <p>With a deep passion for Bharatanatyam and a commitment to preserving India's rich cultural heritage, she established Nrityasswara Kalaangan School of Dance to impart authentic classical dance education and nurture aspiring artists.</p>
    <p>Her teaching philosophy beautifully blends traditional Guru–Shishya Parampara with artistic exploration, emphasising technical precision, expressive storytelling, discipline and devotion.</p>

    <h4>Educational Qualifications & Professional Experience</h4>
    <ul>
      <li>Master of Fine Arts (MFA) in Bharatanatyam.</li>
      <li>Over 15 years of experience in classical dance, teaching and choreography.</li>
      <li>Founder and Director of Nrityasswara Kalaangan School of Dance.</li>
      <li>Bharatanatyam examination examiner and jury member.</li>
      <li>Former Dance Teacher at Vidya Pratishthan's Nanded City Public School, Pune.</li>
      <li>Experience in training students across different age groups, both in India and internationally.</li>
    </ul>

    <h4>Awards & Honours</h4>
    <ul>
      <li>Nritya Bharati Sanman – 2026</li>
      <li>Nritya Srujan Gaurav Puraskar</li>
      <li>Best Teacher Award</li>
      <li>Nritya Vibhushan Award</li>
      <li>Maharashtra Kala Sanman Award</li>
      <li>Nrityasadhana Award</li>
      <li>National Level Excellence Award</li>
      <li>Pune Icon Recognition Award</li>
      <li>International recognition at the Cultural Olympiad of Indian Performing Arts, Singapore.</li>
    </ul>

    <h4>Professional & Artistic Achievements</h4>
    <ul>
      <li>Choreographed and directed various thematic classical dance presentations.</li>
      <li>Organiser of Kalaarpana – An Offering of Arts, a platform dedicated to encouraging emerging artists.</li>
      <li>Participated in various cultural festivals and classical dance events.</li>
      <li>Invited as a jury member for dance competitions.</li>
      <li>Mentored students who have earned recognition at national and international dance competitions.</li>
      <li>Guided students towards excellence in Bharatanatyam diploma examinations.</li>
      <li>Actively contributed to the promotion and preservation of Indian classical dance and cultural heritage.</li>
    </ul>

    <h4>Her Philosophy</h4>
    <p>For her, Bharatanatyam is not merely a performing art but a way of life — a beautiful expression of devotion, discipline, emotion and spirituality.</p>
    <p>Through Nrityasswara, she aspires to create not only accomplished dancers but also confident, culturally rooted and expressive individuals.</p>
    <blockquote>“My vision is to pass on the beauty, discipline and spiritual essence of Bharatanatyam to future generations, keeping our rich artistic heritage alive.”</blockquote>
  </div>
</div>
      </div>
    </section>
  )
}
