import React, { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'
import { api } from '../api'

const MAP_SRC =
  'https://www.google.com/maps?q=Nrityaswara+Kalaangan+School+Of+Dance,+2nd+Floor,+Karale+Plaza,+Near+Bhavesh+Hotel,+Nanded+City,+Sinhgad+Road,+Pune+411068&output=embed'

export default function Contact() {
  usePageTitle('Contact Us')
  const [params] = useSearchParams()
  const selectedClass = params.get('class')

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: selectedClass ? `I would like to enroll in ${selectedClass}.` : '',
    website: '' // honeypot, hidden from real users
  })
  const [status, setStatus] = useState({ state: 'idle', text: '' })

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status.state === 'sending') return
    setStatus({ state: 'sending', text: '' })
    try {
      await api('/api/contact', { method: 'POST', body: form })
      setStatus({ state: 'success', text: 'Thank you! Your message has been sent. We will get back to you soon.' })
      setForm({ name: '', email: '', phone: '', message: '', website: '' })
    } catch (err) {
      setStatus({ state: 'error', text: err.message })
    }
  }

  return (
    <section className="section container">
      <h1 className="mainHeadline">Contact Us</h1>
      <div className="two-col fade-up">
        <form className="contact-form ornamental-card" onSubmit={onSubmit}>
          <div>
            <label htmlFor="name">Your Name</label>
            <input type="text" id="name" name="name" placeholder="Full name" required maxLength={100}
              autoComplete="name" value={form.name} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" placeholder="you@example.com" required
              autoComplete="email" value={form.email} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="phone">Mobile No.</label>
            <input type="tel" id="phone" name="phone" placeholder="+91" required
              pattern="\+?[0-9\s\-()]{7,20}" title="Enter a valid phone number"
              autoComplete="tel" value={form.phone} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="message">Message</label>
            <textarea id="message" name="message" placeholder="Type your message here..." required
              minLength={5} maxLength={2000} value={form.message} onChange={onChange}></textarea>
          </div>

          <div className="hp-field" aria-hidden="true">
            <label htmlFor="website">Leave this field empty</label>
            <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off"
              value={form.website} onChange={onChange} />
          </div>

          <button type="submit" disabled={status.state === 'sending'}>
            {status.state === 'sending' ? 'Sending…' : 'Send Message'}
          </button>
          {status.text && (
            <p className={`form-status ${status.state}`} role={status.state === 'error' ? 'alert' : 'status'}>
              {status.text}
            </p>
          )}
        </form>

        <div className="ornamental-card">
          <h2>Visit Us</h2>
          <p>Nrityasswara Kalangan Schl. of Daance<br />2nd Floor, Karale Plaza, Near Bhavesh Hotel, Nanded City, Sinhgad Road, Pune 411068</p>
          <div className="ratio-16x9 map-placeholder">
            <iframe
              title="Map to Nrityasswara Kalangan Schl. of Daance"
              src={MAP_SRC}
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
          <p><strong>Phone:</strong> <a href="tel:+919695550759">+91 96955 50759</a> / <a href="tel:+919623447379">+91 96234 47379</a></p>
          <p><strong>Email:</strong> <a href="mailto:info@nrityasswara.com">info@nrityasswara.com</a></p>
        </div>
      </div>
    </section>
  )
}
