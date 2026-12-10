import Container from '../../../components/common/Container'
import Button from '../../../components/ui/Button'

export default function JoinBand({ content }) {
  return (
    <section className="pb-[clamp(48px,7vw,80px)]">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-primary p-[clamp(32px,5vw,56px)] text-on-primary">
          <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-2.5">
            <h2 className="font-head text-[clamp(26px,4vw,38px)] font-bold leading-tight">{content.title}</h2>
            <p className="text-[17px] leading-relaxed opacity-90">{content.text}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button to="/membership/apply" variant="light">Apply for membership</Button>
            <Button to="/branches" variant="outlineLight">Find a branch</Button>
          </div>
        </div>
      </Container>
    </section>
  )
}
