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
            'paragraphs' => $this->body ? array_values(array_filter(preg_split('/\R{2,}/', trim($this->body)))) : [],
            'image'      => $this->image_path ? url('storage/'.$this->image_path) : null,
            'status'     => $this->status,
            'branch'     => $this->whenLoaded('branch', fn () => $this->branch?->name),
            'author'     => $this->whenLoaded('author', fn () => $this->author?->name),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
