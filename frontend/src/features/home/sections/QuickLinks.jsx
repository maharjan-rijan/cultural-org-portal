import Container from '../../../components/common/Container'
import Card from '../../../components/ui/Card'
import Icon from '../../../components/ui/Icon'

export default function QuickLinks({ items }) {
  return (
    <section>
      <Container className="grid gap-4 pb-[clamp(40px,6vw,72px)] sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Card key={item.title} to={item.to} className="flex flex-col gap-2.5 p-6">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[14px] bg-soft text-link">
              <Icon name={item.icon} />
            </span>
            <h3 className="font-head text-xl font-bold">{item.title}</h3>
            <p className="text-[15px] leading-relaxed text-muted">{item.text}</p>
          </Card>
        ))}
      </Container>
    </section>
  )
}
