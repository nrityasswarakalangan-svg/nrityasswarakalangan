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
          <h2>Our Vision</h2>
          <p>Preserve, practice, and pass on the classical arts with rigour, grace, and humility.</p>
          <p>To establish a centre of excellence in Bharatanatyam education, preserving the authenticity of Indian classical dance while inspiring generations of skilled, expressive and culturally conscious artists.</p>
          <h2>Our Mission</h2>
          <ul>
            <li>Impart authentic and systematic Bharatanatyam education.</li>
            <li>Uphold the values of the traditional Guru–Shishya Parampara.</li>
            <li>Nurture artistic excellence, creativity, discipline and confidence.</li>
            <li>Provide meaningful performance opportunities on national and international platforms.</li>
            <li>Promote Indian classical arts through education, cultural initiatives and artistic productions.</li>
            <li>Encourage holistic artistic and personal development.</li>
            <li>Community &amp; culture</li>
          </ul>
          <h2>Affiliation & Recognition</h2>
          <ul>
            <li>Affiliated to Bharati Vidyapeeth, Pune, since 2018.</li>
            <li>Recognised Examination Centre – Pune 16.</li>
            <li>Structured seven-year Bharatanatyam diploma programme.</li>
            <li>Comprehensive practical and theoretical education.</li>
            <li>Annual examinations and certification through Bharati Vidyapeeth.</li>
          </ul>
          <h2>Our Commitment</h2>
          <p>At Nrityasswara, our commitment extends beyond teaching dance. We strive to nurture artistic individuality, uphold cultural values and empower students to carry forward the timeless legacy of Bharatanatyam.</p>
          <p>Nurturing Artists. Preserving Heritage. Inspiring Excellence.</p>
          <blockquote className="guru-quote">
            “Art is sadhana — everyday practice with a compassionate heart.”
          </blockquote>
        </div>
        <div className="ornamental-card">
  {/* 1. Guru logo / portrait */}
  <div className="guru-logo">
    <div className="profile-img placeholder" role="img" aria-label="Guru portrait"></div>
  </div>
  {/* 2. Guru name */}
  <div className="guru-name">
    <h2><small>Guru Mrs. Gowrri Pras. Taval</small></h2>
    <h3><small>MFA in Bharatanatyam | Classical Dancer | Performer | Choreographer | Guru</small></h3>
    <h5>Founder & Director – Nrityasswara Kalangan Schl. of Daance</h5>
  </div>
  {/* 3. Guru description */}
  <div className="guru-description">
    <p>Mrs. Gowrri Pras. Taval is an accomplished Bharatanatyam exponent, choreographer and educator with over 15 years of experience in classical dance, performance and artistic training.</p>
    <p>With a strong academic foundation and extensive performing experience, she is committed to preserving, promoting and propagating the rich heritage of Indian classical dance. Her approach integrates the traditional Guru–Shishya Parampara with academic rigour, technical precision and artistic expression.</p>
    <p>As the Founder and Director of Nrityasswara, she continues to nurture aspiring artists through structured classical dance education, professional performance opportunities and individual artistic development.</p>

    <h4>Academic Qualifications</h4>
    <ul>
      <li>Bachelor's Degree in Bharatanatyam - Nalanda Nrityakala Mahavidyalaya, Mumbai.</li>
      <li>Master of Fine Arts (MFA) in Bharatanatyam - Bharati Vidyapeeth (Deemed to be University), Pune.</li>      
    </ul>
    <h4>Professional Experience</h4>
    <ul>
      <li>Over 15 years of experience in Bharatanatyam education, performance and choreography.</li>
      <li>Founder and Director of Nrityasswara Kalangan Schl. Of Daance.</li>
      <li>Bharatanatyam examination examiner and dance competition jury member.</li>
      <li>Former Dance Teacher at Vidya Pratishthan's Nanded City Public School, Pune.</li>
      <li>Mentor to aspiring classical dancers across India and internationally.</li>
      <li>Director and choreographer of thematic classical dance productions.</li>
    </ul>

    <h4>Awards & Recognitions</h4>
    <ul>
      <li>Nritya Bharati Sanman – 2026</li>
      <li>Nritya Srujan Gaurav Puraskar</li>
      <li>Nritya Vibhushan Award</li>
      <li>Maharashtra Kala Sanman Award</li>
      <li>Nrityasadhana Award</li>
      <li>Best Teacher Award</li>
      <li>National Level Excellence Award</li>
      <li>Pune Icon Recognition Award</li>
      <li>International recognition at the Cultural Olympiad of Indian Performing Arts, Singapore.</li>
    </ul>

    <h4>Artistic Training & Performance Repertoire</h4>
    <p>Her formative years at Nalanda Nrityakala Mahavidyalaya provided extensive exposure to distinguished artistic guidance, classical dance ballets, theatrical productions and professional performances.</p>
    <h5>Under Dr. Kanak Rele</h5>
    <ul>
      <li>The Buddha – The Enlightened One</li>
      <li>Santavani</li>
    </ul>
    <h5>Under Dr. Malati Agneeswaran</h5>
    <ul>
      <li>Koni</li>
      <li>Panchamahabhutas</li>
      <li>Annual Dance Productions</li>
    </ul>
    <h5>Under Choreographer Umesh Jadhav</h5>
    <ul>
      <li>45th Maharashtra State Awards, Mumbai</li>
      <li>Garja Maharashtra</li>
    </ul>
    <h5>Other Artistic Endeavours</h5>
    <ul>
      <li>Vasai Fort Festival – Vijaya Utsav II</li>
      <li>Strigatha – Documentary</li>
    </ul>

    <h4>Artistic Leadership & Contributions</h4>
    <ul>
      <li>Conceptualised and organised *Kalaarpana – An Offering of Arts*, a platform dedicated to promoting emerging talent in Indian performing arts.</li>
      <li>Mentored students who have earned accolades at national and international dance competitions.</li>
      <li>Guided students towards academic and artistic excellence in Bharatanatyam diploma examinations.</li>
      <li>Created opportunities for young artists through cultural festivals, competitions and stage productions.</li>
      <li>Contributed to the preservation and promotion of Indian classical dance through education, performance and cultural initiatives.</li>
    </ul>

    <h4>Artistic Philosophy</h4>
    <p>Mrs. Gowrri Pras. Taval regards Bharatanatyam as a profound artistic and spiritual discipline that transcends performance. Her vision is to cultivate technically proficient, expressive and culturally conscious artists while upholding the authenticity and timeless traditions of Indian classical dance.</p>
    <blockquote>“My vision is to pass on the beauty, discipline and spiritual essence of Bharatanatyam to future generations, keeping our rich artistic heritage alive.”</blockquote>
  </div>
</div>
      </div>
    </section>
  )
}
