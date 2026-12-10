import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import ContactForm from '@/features/contact/ContactForm'
import ContactInfo from '@/features/contact/ContactInfo'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Contact' }]

export default function ContactPage() {
  return (
    <>
      <SeoHead title="Contact us" description="Get in touch with our office." />
      <PageHeader title="Contact us" native="सम्पर्क" subtitle="Questions, suggestions or want to get involved? We would love to hear from you." crumbs={crumbs} />

      <Section innerClassName="grid gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <div className="relative rounded-3xl border border-line bg-surface p-[clamp(24px,4vw,40px)]">
          <h2 className="mb-6 font-head text-2xl font-bold">Send us a message</h2>
          <ContactForm />
        </div>
        <ContactInfo />
      </Section>
    </>
  )
}
