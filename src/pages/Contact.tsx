import { useState, useRef, type ChangeEvent, type FormEvent } from "react";
import { useSound } from "../context/useSound";
import { usePageMeta, type PageMeta } from "../hooks/usePageMeta";
import { socialLinks, specialLinks } from "../data/links";
import { CONTACT_EMAIL, CONTACT_MAIL_HREF } from "../data/site";
import PageHeader from "../components/ui/PageHeader";
import Container from "../components/ui/Container";
import LinkRow from "../components/ui/LinkRow";
import { BOOKING_URL, openBooking } from "../lib/booking";
import ScrollProgress from "../components/layout/ScrollProgress";
import { FaDiscord } from "react-icons/fa";
import ThemedImage from "../components/ui/ThemedImage";
import { FiCheck, FiCopy } from "react-icons/fi";

const PAGE_META: PageMeta = {
  title: "Contact | Uttkarsh Ruparel",
  description:
    "Get in touch with Uttkarsh Ruparel about backend engineering roles, collaborations or questions.",
  path: "/contact",
};

const BRAND_COLORS: Record<string, string> = {
  LinkedIn: "#0a66c2",
};

const markClass = "size-5 shrink-0";
const imageClass = `${markClass} object-contain`;

const fieldClass =
  "w-full border-0 border-b border-line-strong bg-transparent py-3 text-lg text-fg transition-colors duration-200 placeholder:text-faint hover:border-faint focus:border-fg focus:outline-none";

const labelClass = "eyebrow mb-1 block";

export default function Contact() {
  usePageMeta(PAGE_META);
  const form = useRef<HTMLFormElement>(null);
  const { play } = useSound();
  const [copied, setCopied] = useState(false);
  const discord = specialLinks.find((link) => link.type === "copy");
  const [formData, setFormData] = useState({
    user_name: "",
    user_email: "",
    subject: "",
    message: "",
  });
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(
    null
  );

  const isFormValid =
    formData.user_name.trim() &&
    formData.user_email.trim() &&
    formData.message.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.user_email);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const sendEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.user_name,
          email: formData.user_email,
          subject: formData.subject,
          message: formData.message,
          website,
        }),
      });

      if (!response.ok) throw new Error(`Request failed: ${response.status}`);

      setSubmitStatus("success");
      play("success");
      setFormData({ user_name: "", user_email: "", subject: "", message: "" });
    } catch {
      setSubmitStatus("error");
      play("fail");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-bg">
      <ScrollProgress />

      <Container>
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <PageHeader
              label="Contact"
              title="Have a role, a project or a question?"
              faint="Send it over."
            />

            <p className="mt-8 max-w-md text-base leading-[1.8] text-muted">
              Send a message here, or reach me directly on any of these.
            </p>

            <ul className="mt-8 border-t border-line [&_a]:py-3.5 [&_a]:text-xl [&_button]:py-3.5 [&_button]:text-xl">
              <li>
                <LinkRow
                  label="Email"
                  lead={
                    <img
                      src="/contact/gmail.webp"
                      alt=""
                      className={imageClass}
                    />
                  }
                  href={CONTACT_MAIL_HREF}
                  hint={CONTACT_EMAIL}
                  hideHintOnMobile
                />
              </li>
              <li>
                <LinkRow
                  label="Book a call"
                  lead={
                    <img
                      src="/contact/cal.webp"
                      alt=""
                      className={`${imageClass} rounded-sm ring-1 ring-line-strong dark:ring-0`}
                    />
                  }
                  href={BOOKING_URL}
                  onClick={openBooking}
                />
              </li>
              {socialLinks.map(({ name, url, icon: Icon }) => (
                <li key={name}>
                  <LinkRow
                    label={name}
                    lead={
                      name === "LeetCode" ? (
                        <ThemedImage
                          light="/contact/leetcode-light.webp"
                          dark="/contact/leetcode-dark.webp"
                          alt=""
                          className={markClass}
                        />
                      ) : (
                        <Icon
                          className={markClass}
                          color={BRAND_COLORS[name]}
                        />
                      )
                    }
                    href={url}
                  />
                </li>
              ))}
              {discord && discord.type === "copy" && (
                <li>
                  <LinkRow
                    label="Discord"
                    lead={<FaDiscord className={markClass} color="#5865f2" />}
                    hint={copied ? "Copied" : "Copy handle"}
                    icon={
                      copied ? (
                        <FiCheck className="shrink-0 text-lg" />
                      ) : (
                        <FiCopy className="shrink-0 text-lg" />
                      )
                    }
                    onClick={() => {
                      navigator.clipboard.writeText(discord.value);
                      play("copy");
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1400);
                    }}
                  />
                </li>
              )}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <p className="mb-8 eyebrow">Send a message</p>

            <form className="space-y-10" ref={form} onSubmit={sendEmail}>
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
              >
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              <div className="grid gap-10 sm:grid-cols-2">
                <div>
                  <label htmlFor="user_name" className={labelClass}>
                    Your Name
                  </label>
                  <input
                    id="user_name"
                    type="text"
                    name="user_name"
                    value={formData.user_name}
                    onChange={handleChange}
                    className={fieldClass}
                    required
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label htmlFor="user_email" className={labelClass}>
                    Email Address
                  </label>
                  <input
                    id="user_email"
                    type="email"
                    name="user_email"
                    value={formData.user_email}
                    onChange={handleChange}
                    className={fieldClass}
                    required
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className={labelClass}>
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className={fieldClass}
                  placeholder="What is this regarding?"
                />
              </div>

              <div>
                <label htmlFor="message" className={labelClass}>
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  className={`${fieldClass} resize-none`}
                  rows={5}
                  required
                  placeholder="Type your message here..."
                />
              </div>

              {submitStatus === "success" && (
                <p
                  role="status"
                  className="border-l-2 border-fg pl-4 text-base leading-[1.7] text-fg"
                >
                  Thank you for your message! I'll get back to you soon.
                </p>
              )}

              {submitStatus === "error" && (
                <p
                  role="alert"
                  className="border-l-2 border-fg pl-4 text-base leading-[1.7] text-muted"
                >
                  Sorry, your message didn't go through. Please try again in a
                  moment, or email me directly at{" "}
                  <a
                    href={CONTACT_MAIL_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-line text-fg"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              )}

              <button
                type="submit"
                disabled={!isFormValid}
                className="inline-flex cursor-pointer items-center border border-fg px-8 py-3.5 text-sm text-fg transition-colors duration-200 hover:bg-fg hover:text-bg disabled:cursor-not-allowed disabled:border-line-strong disabled:text-faint disabled:hover:bg-transparent disabled:hover:text-faint"
              >
                {isSubmitting ? "Sending..." : "Send message"}
              </button>
            </form>
          </div>
        </div>
      </Container>
    </main>
  );
}
