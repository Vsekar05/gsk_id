import { useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import gskLogo from './assets/gsk-logo.png'
import gskSignature from './assets/gsk-signature.png'
import './App.css'

const initialForm = {
  name: '',
  code: '',
  dob: '',
  doj: '',
  mobile: '',
  alternate: '',
}

const fixedDetails = {
  company: 'ManPower Consultancy Pvt. Ltd.,',
  designation: 'Drona Driver',
  project: 'Drive On',
  workingPlace: 'Tata Motors',
  officeAddress: [
    'No.13 Shiva Shanmugam Street,',
    'Sv Nagar, Redhills Main Road',
    'Ambattur, Tiruvallur- 600053',
  ],
  email: 'office@gskorganization.com',
  website: 'www.gskorganization.com',
}

function formatDate(value) {
  if (!value) return ''

  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}

function LogoLockup() {
  return (
    <>
      <img className="gsk-logo" src={gskLogo} alt="" />
    </>
  )
}

function CropMarks() {
  return (
    <>
      <span className="crop crop-top-left" />
      <span className="crop crop-top-right" />
      <span className="crop crop-mid-left" />
      <span className="crop crop-mid-right" />
      <span className="crop crop-center" />
    </>
  )
}

function App() {
  const frontPageRef = useRef(null)
  const backPageRef = useRef(null)
  const [form, setForm] = useState(initialForm)
  const [photo, setPhoto] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const isComplete = form.name && form.code && form.dob && form.doj && form.mobile && photo

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]

    if (!file) {
      setPhoto('')
      return
    }

    const reader = new FileReader()
    reader.onload = () => setPhoto(reader.result)
    reader.readAsDataURL(file)
  }

  async function capturePage(pageElement) {
    await Promise.all(
      Array.from(pageElement.querySelectorAll('img')).map((image) => {
        if (image.complete && image.naturalWidth > 0) {
          return image.decode?.().catch(() => undefined) ?? Promise.resolve()
        }

        return new Promise((resolve) => {
          image.onload = resolve
          image.onerror = resolve
        }).then(() => image.decode?.().catch(() => undefined))
      }),
    )

    const canvas = await html2canvas(pageElement, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
    })

    return canvas.toDataURL('image/png', 1)
  }

  async function handleDownload() {
    if (!isComplete || isGenerating) return

    setIsGenerating(true)

    try {
      await document.fonts?.ready

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      })
      const width = pdf.internal.pageSize.getWidth()
      const height = pdf.internal.pageSize.getHeight()
      const frontImage = await capturePage(frontPageRef.current)
      const backImage = await capturePage(backPageRef.current)

      pdf.addImage(frontImage, 'PNG', 0, 0, width, height)
      pdf.addPage('a4', 'landscape')
      pdf.addImage(backImage, 'PNG', 0, 0, width, height)
      pdf.save(`${form.code || 'employee'}-id-card.pdf`)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="form-card">
        <div className="intro">
          <p className="eyebrow">GSK ID Card Generator</p>
          <h1>Create employee ID card</h1>
          <p>Enter the employee details and upload a passport size photo to download the two-page PDF.</p>
        </div>

        <div className="form-grid">
          <label>
            Passport size photo
            <input type="file" accept="image/*" onChange={handlePhotoChange} />
          </label>

          <label>
            Employee name
            <input name="name" value={form.name} onChange={handleChange} placeholder="M. JAGADISHA" />
          </label>

          <label>
            Employee code
            <input name="code" value={form.code} onChange={handleChange} placeholder="203868" />
          </label>

          <label>
            Date of birth
            <input name="dob" type="date" value={form.dob} onChange={handleChange} />
          </label>

          <label>
            Date of joining
            <input name="doj" type="date" value={form.doj} onChange={handleChange} />
          </label>

          <label>
            Mobile number
            <input name="mobile" value={form.mobile} onChange={handleChange} placeholder="8217668603" />
          </label>

          <label>
            Alternate number
            <input name="alternate" value={form.alternate} onChange={handleChange} placeholder="Optional" />
          </label>
        </div>

        {photo && (
          <div className="photo-preview">
            <img src={photo} alt="Uploaded employee" />
            <span>Photo uploaded</span>
          </div>
        )}

        {isComplete && (
          <button className="download-button" type="button" onClick={handleDownload} disabled={isGenerating}>
            {isGenerating ? 'Preparing PDF...' : 'Download ID'}
          </button>
        )}
      </section>

      <section className="preview-card">
        <h2>PDF preview</h2>
        <p>The downloaded PDF contains the front and back pages with this same print layout.</p>
        <div className="pdf-stage">
        <section className="pdf-page" ref={frontPageRef}>
          <CropMarks />
          <div className="pdf-item front-brand-section">
            <LogoLockup />
            <div className="employee-photo">{photo && <img src={photo} alt="" />}</div>
            <strong className="employee-name photo-employee-name">{form.name || 'EMPLOYEE NAME'}</strong>
          </div>
          <div className="pdf-item employee-details">
            <p>
              <b>Emp. Code</b>
              <span>:</span>
              <strong>{form.code || '000000'}</strong>
            </p>
            <p>
              <b>Designation</b>
              <span>:</span>
              {fixedDetails.designation}
            </p>
            <p>
              <b>Project</b>
              <span>:</span>
              {fixedDetails.project}
            </p>
            <p>
              <b>Working Place</b>
              <span>:</span>
              {fixedDetails.workingPlace}
            </p>
          </div>
          <div className="pdf-item signature">
            <img className="signature-image" src={gskSignature} alt="Authorised signature" />
            <strong>Authorised Signature</strong>
          </div>
        </section>

        <section className="pdf-page" ref={backPageRef}>
          <CropMarks />
          <div className="pdf-item back-details">
            <p>
              <b>Date of Birth</b>
              <span>:</span>
              <strong>{formatDate(form.dob) || 'DD/MM/YYYY'}</strong>
            </p>
            <p>
              <b>Date of Joining</b>
              <span>:</span>
              <strong>{formatDate(form.doj) || 'DD/MM/YYYY'}</strong>
            </p>
            <p>
              <b>Mobile No.</b>
              <span>:</span>
              <strong>{form.mobile || '0000000000'}</strong>
            </p>
            <p>
              <b>Alternate Number</b>
              <span>:</span>
              <strong>{form.alternate}</strong>
            </p>
          </div>

          <div className="pdf-item office-section">
            <strong className="office-heading">Office Address</strong>
            <div className="office-block">
              {fixedDetails.officeAddress.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </div>
          </div>

          <div className="pdf-item contact-block">
            <span>Email : {fixedDetails.email}</span>
            <span>{fixedDetails.website}</span>
          </div>
        </section>
      </div>
      </section>
    </main>
  )
}

export default App
