<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\DownloadFile */
class DownloadResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $kb = $this->size / 1024;

        return [
            'id'       => $this->id,
            'title'    => $this->title,
            'category' => $this->category,
            'type'     => 'PDF',
            'size'     => $kb >= 1024 ? round($kb / 1024, 1).' MB' : max(1, (int) round($kb)).' KB',
            'date'     => $this->created_at?->format('d F Y'),
            'href'     => url("api/v1/downloads/{$this->id}/file"),
            'uploaded_by' => $this->whenLoaded('uploader', fn () => $this->uploader?->name),
        ];
    }
}
