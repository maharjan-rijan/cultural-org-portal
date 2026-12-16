<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\ContentItem */
class ContentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'type'       => $this->type,
            'title'      => $this->title,
            'slug'       => $this->slug,
            'category'   => $this->category,
            'date'       => $this->item_date?->toDateString(),
            'date_label' => $this->item_date?->format('d F Y'),
            'summary'    => $this->summary,
            'body'       => $this->body,
            'summary_text' => $this->summary ? trim(preg_replace('/\s+/', ' ', strip_tags(str_replace(['</p>', '</li>', '<br>'], ' ', $this->summary)))) : null,
            'paragraphs' => $this->body ? array_values(array_filter(array_map(fn ($p) => trim(strip_tags($p)), preg_split('/\R{2,}|<\/p>/', trim($this->body))))) : [],
            'image'      => $this->image_path ? url('storage/'.$this->image_path) : null,
            'images'     => $this->whenLoaded('images', fn () => $this->images->map(fn ($i) => ['id' => $i->id, 'url' => url('storage/'.$i->path), 'caption' => $i->caption])->values()),
            'status'     => $this->status,
            'branch'     => $this->whenLoaded('branch', fn () => $this->branch?->name),
            'author'     => $this->whenLoaded('author', fn () => $this->author?->name),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
