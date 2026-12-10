import PictureSlot from '@/components/common/PictureSlot'

export default function PersonCard({ person }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="aspect-square overflow-hidden rounded-[20px]">
        <PictureSlot src={person.photo} alt={person.name} label="Photo" />
      </div>
      <div>
        <div className="font-head text-lg font-bold">{person.name}</div>
        <div className="text-sm text-muted">{person.position}</div>
      </div>
    </div>
  )
}
