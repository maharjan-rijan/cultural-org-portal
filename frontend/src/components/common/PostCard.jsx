// REPLACES the existing PostCard.jsx (adds variant="grid")
import Card from '@/components/ui/Card'
import PictureSlot from '@/components/common/PictureSlot'

/** variant: "featured" (big, image) | "grid" (image on top, list pages) | "compact" (text only) */
export default function PostCard({ post, variant = 'compact' }) {
  const to = `/news/${post.slug}`
  const meta = `${post.category} · ${post.date}`

  if (variant === 'featured') {
    return (
      <Card to={to} tone="bg" className="flex flex-col overflow-hidden rounded-[20px]">
        <PictureSlot src={post.image} alt={post.title} label="News photo" className="aspect-video" />
        <div className="flex flex-col gap-2.5 p-6">
          <span className="text-[13px] font-bold text-link">{meta}</span>
          <h3 className="font-head text-[26px] font-bold leading-tight">{post.title}</h3>
          <p className="text-base leading-relaxed text-muted">{post.excerpt}</p>
        </div>
      </Card>
    )
  }

  if (variant === 'grid') {
    return (
      <Card to={to} className="flex h-full flex-col overflow-hidden rounded-[20px]">
        <PictureSlot src={post.image} alt={post.title} label="News photo" className="aspect-[16/10]" />
        <div className="flex flex-1 flex-col gap-2 p-5">
          <span className="text-[13px] font-bold text-link">{meta}</span>
          <h3 className="font-head text-xl font-bold leading-snug">{post.title}</h3>
          <p className="line-clamp-3 text-[15px] leading-relaxed text-muted">{post.excerpt}</p>
          <span className="mt-auto pt-2 font-bold text-link">Read more</span>
        </div>
      </Card>
    )
  }

  return (
    <Card to={to} tone="bg" className="flex flex-col gap-2 p-[22px]">
      <span className="text-[13px] font-bold text-link">{meta}</span>
      <h3 className="font-head text-xl font-bold leading-snug">{post.title}</h3>
      <p className="text-[15px] leading-relaxed text-muted">{post.excerpt}</p>
    </Card>
  )
}
