<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Committee;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Provincial / district / local committees (admin: organization.manage). The public site reads them from GET /committee/{level}. */
class AdminCommitteeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $rows = Committee::with('posts.user')->when($request->query('level'), fn ($q, $l) => $q->where('level', $l))->orderBy('level')->orderBy('name')->get();

        return response()->json(['data' => $rows]);
    }

    public function store(Request $request): JsonResponse
    {
        $committee = DB::transaction(fn () => $this->save(new Committee(), $request, true));

        return response()->json(['data' => $committee->load('posts')], 201);
    }

    public function update(Request $request, Committee $committee): JsonResponse
    {
        DB::transaction(fn () => $this->save($committee, $request, false));

        return response()->json(['data' => $committee->load('posts')]);
    }

    public function destroy(Committee $committee): JsonResponse
    {
        $committee->delete();

        return response()->json(['message' => 'Committee deleted.']);
    }

    private function save(Committee $committee, Request $request, bool $creating): Committee
    {
        $data = $request->validate([
            'level'    => [$creating ? 'required' : 'prohibited', Rule::in(Committee::LEVELS)],
            'name'     => ['required', 'string', 'max:150'],
            'province' => ['required', 'string', 'max:40'],
            'district' => ['nullable', 'string', 'max:60'],
            'type'     => ['nullable', 'string', 'max:40'],
            'phone'    => ['nullable', 'string', 'max:20'],
            'email'    => ['nullable', 'email', 'max:190'],
            'term'     => ['nullable', 'string', 'max:40'],
            // { chairperson: { user_id?, name? }, secretary: { ... } }  (send null to clear a post)
            'posts'                    => ['nullable', 'array'],
            'posts.chairperson'        => ['nullable', 'array'],
            'posts.secretary'          => ['nullable', 'array'],
            'posts.*.user_id'          => ['nullable', 'integer', 'exists:users,id'],
            'posts.*.name'             => ['nullable', 'string', 'max:120'],
        ]);

        $committee->fill(collect($data)->except('posts')->all())->save();

        foreach (array_keys(Committee::POSITIONS) as $position) {
            if (! array_key_exists($position, $data['posts'] ?? [])) {
                continue;
            }
            $post = $data['posts'][$position];
            if (empty($post['user_id']) && empty($post['name'])) {
                $committee->posts()->where('position', $position)->delete();
            } else {
                $committee->posts()->updateOrCreate(['position' => $position], ['user_id' => $post['user_id'] ?? null, 'name' => $post['name'] ?? null]);
            }
        }

        return $committee;
    }
}
