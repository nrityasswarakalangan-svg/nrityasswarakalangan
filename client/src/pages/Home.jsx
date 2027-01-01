import React from 'react'
import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'
import { useSiteMedia } from '../context/SiteMedia'

export default function Home() {
  usePageTitle('')
  const { video } = useSiteMedia()
  return (
    <>
      <section className="hero hero-video">
        <video
  className="hero-video-bg"
  preload="metadata"
  autoPlay
  muted
  playsInline
  loop
  poster="/assets/video/background-thumbnail.jpg"
>
  <source src="https://www.youtube.com/watch?v=6yELtczE0C8" type="video/mp4"></source>
</video>
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1>Nrityasswara Kalangan Schl. of Daance</h1>
          <p className="sanskrit">“।। कला साधना, नृत्यम् आराधना ।।”</p>
          <p className="tagline">Preserving Tradition. Inspiring Generations.</p>
          <div className="cta-row">
            <Link className="btn btn-gold" to="/classes">View Classes</Link>
            <Link className="btn btn-outline" to="/contact">Enroll Now</Link>
          </div>
        </div>
        <img className="lotus-divider top" src="/assets/svg/lotus-divider.svg" alt="" aria-hidden="true" />
        <img className="lotus-divider bottom" src="/assets/svg/lotus-divider.svg" alt="" aria-hidden="true" />
      </section>

      <section className="section container about-section fade-up">
        <div className="two-col">
          <div className="about-text">
            <h2>About the Academy</h2>
            <p>Nrityasswara Kalaangan Schl. of Daance is a recognised examination centre of Bharati Vidyapeeth, Pune (Centre Code: Pune 16).

The institute offers a structured seven-year Bharatanatyam diploma course, with systematic practical and theoretical training, annual examinations and certification through Bharati Vidyapeeth.

Through a comprehensive curriculum, students gain knowledge of classical dance techniques, rhythm, abhinaya, dance theory and Indian cultural traditions.
 teaching methods.
            </p>
            <Link className="btn btn-link" to="/about">Learn more →</Link>
          </div>
          {video && (
            <div className="about-video ornamental-card">
              <div className="ratio-16x9">
                <video src={video} controls playsInline preload="metadata"></video>
              </div>
              <small className="muted">A glimpse into our vibrant dance journey.</small>
            </div>
          )}
        </div>
      </section>

      <section className="section highlight fade-up">
        <div className="container">
          <h2 className="mainHeadline">What We Offer</h2>
          <div className="cards offer-grid">
            <article className="card ornate">
              <h3>Bharatanatyam</h3>
              <p>Structured margam-based training, adavus, abhinaya, and repertoire development.</p>
            </article>
            <article className="card ornate">
              <h3>Authentic Bharatanatyam Training</h3>
              <p>Rooted in the traditional Guru–Shishya Parampara.</p>
            </article>
            <article className="card ornate">
              <h3>Certified Diploma Courses</h3>
              <p>Affiliated to Bharati Vidyapeeth, Pune.</p>
            </article>
            <article className="card ornate">
              <h3>Beginner to Advanced Training</h3>
              <p>A systematic, level-wise curriculum.</p>
            </article>
            <article className="card ornate">
              <h3>Specialised Batches</h3>
              <p>Kids, ladies and mother–daughter duos.</p>
            </article>
            <article className="card ornate">
              <h3>Online & Offline Classes</h3>
              <p>For students across India and abroad.</p>
            </article>
            <article className="card ornate">
              <h3>Practical & Theoretical Education</h3>
              <p>Adavus, Abhinaya, Mudras, Tala, Laya and dance theory.</p>
            </article>
            <article className="card ornate">
              <h3>Examination Preparation</h3>
              <p>Structured guidance for annual practical and theory examinations.</p>
            </article>
            <article className="card ornate">
              <h3>Stage Performance Opportunities</h3>
              <p>Solo, duet and group performances.</p>
            </article>
            <article className="card ornate">
              <h3>National & International Competitions</h3>
              <p>Opportunities to showcase talent on various platforms.</p>
            </article>
            <article className="card ornate">
              <h3>Dance Festivals & Artistic Productions</h3>
              <p>Kalaarpana, Nrityaarpana and thematic presentations.</p>
            </article>
            <article className="card ornate">
              <h3>Workshops & Masterclasses</h3>
              <p>Enhancing artistic knowledge and performance skills.</p>
            </article>
            <article className="card ornate">
              <h3>Salangai Pooja</h3>
              <p>Celebrating an important milestone in a dancer's journey.</p>
            </article>
            <article className="card ornate">
              <h3>Personalised Guidance</h3>
              <p>Individual attention, artistic development and confidence building.</p>
            </article>
            <article className="card ornate">
              <h3>Cultural & Spiritual Enrichment</h3>
              <p>Developing a deeper connection with Indian traditions and heritage.</p>
            </article>
            <article className="card ornate">
              <h3>Workshops</h3>
              <p>Immersive sessions by guest gurus, lecture-demonstrations, and choreography labs.</p>
            </article>
          </div>
        </div>
      </section>
    </>
  )
}
