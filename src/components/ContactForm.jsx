import { useRef, useState } from "react";
import { person } from "../data/content.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please tell me your name.";
  if (!values.email.trim()) errors.email = "Please add your email address.";
  else if (!emailPattern.test(values.email.trim())) errors.email = "That email address doesn’t look right.";
  if (!values.message.trim()) errors.message = "Add a short message so I know what this is about.";
  return errors;
}

function Field({ id, label, error, touched, children }) {
  return (
    <div className={`field${error && touched ? " has-error" : ""}${touched && !error ? " is-valid" : ""}`}>
      {children}
      <label htmlFor={id}>{label}</label>
      <span className="field-line" aria-hidden="true" />
      <p className="field-error" id={`${id}-error`} role={error && touched ? "alert" : undefined}>{touched ? error : ""}</p>
    </div>
  );
}

/* Validated "draft an email" form: builds a mailto link, stores and sends nothing itself. */
export default function ContactForm() {
  const [formValues, setFormValues] = useState({ name: "", email: "", message: "" });
  const [touched, setTouched] = useState({});
  const [mailLink, setMailLink] = useState("");
  const formRef = useRef(null);
  const errors = validate(formValues);

  function update(field, value) {
    setMailLink("");
    setFormValues((current) => ({ ...current, [field]: value }));
  }

  function prepareEmail(event) {
    event.preventDefault();
    setTouched({ name: true, email: true, message: true });
    const found = validate(formValues);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    const subject = `Portfolio enquiry from ${formValues.name.trim()}`;
    const body = `Name: ${formValues.name.trim()}\nEmail: ${formValues.email.trim()}\n\n${formValues.message.trim()}`;
    setMailLink(`mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  }

  const touch = (field) => () => setTouched((current) => ({ ...current, [field]: true }));
  const invalid = (field) => Boolean(errors[field] && touched[field]);

  return (
    <form className="contact-form" onSubmit={prepareEmail} noValidate ref={formRef} data-reveal style={{ "--d": 2 }}>
      <div className="form-heading">
        <p className="eyebrow">A QUICK NOTE</p>
        <h3>Draft an email</h3>
        <p>Opens your email app; no form data is stored or sent by this site.</p>
      </div>
      <Field id="contact-name" label="Your name" error={errors.name} touched={touched.name}>
        <input id="contact-name" name="name" placeholder=" " autoComplete="name" required maxLength="120" value={formValues.name} aria-invalid={invalid("name")} aria-describedby="contact-name-error" onBlur={touch("name")} onChange={(event) => update("name", event.target.value)} />
      </Field>
      <Field id="contact-email" label="Your email" error={errors.email} touched={touched.email}>
        <input id="contact-email" name="email" type="email" placeholder=" " autoComplete="email" required maxLength="254" value={formValues.email} aria-invalid={invalid("email")} aria-describedby="contact-email-error" onBlur={touch("email")} onChange={(event) => update("email", event.target.value)} />
      </Field>
      <Field id="contact-message" label="Message" error={errors.message} touched={touched.message}>
        <textarea id="contact-message" name="message" placeholder=" " rows="5" required maxLength="5000" value={formValues.message} aria-invalid={invalid("message")} aria-describedby="contact-message-error" onBlur={touch("message")} onChange={(event) => update("message", event.target.value)} />
      </Field>
      <div className="form-actions">
        <button className="button button-primary" type="submit" data-magnetic="0.2">Prepare email <span aria-hidden="true">↗</span></button>
        {mailLink && <a className="mailto-ready" href={mailLink}>Continue in your email app <span aria-hidden="true">↗</span></a>}
      </div>
      <p className="form-status" role="status">{mailLink ? "Your email is ready. Use the link to open it in your email app." : ""}</p>
    </form>
  );
}
