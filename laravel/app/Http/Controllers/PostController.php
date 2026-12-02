<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 5);
        $posts = Post::with('user:id,name,email')
            ->latest()
            ->paginate($perPage);

        return response()->json($posts);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $post = $request->user()->posts()->create($validated);

        return response()->json([
            'message' => 'Post berhasil dibuat',
            'data' => $post->load('user:id,name,email'),
        ], 201);
    }

    public function show($id)
    {
        $post = Post::with('user:id,name,email')->findOrFail($id);

        return response()->json([
            'data' => $post,
        ]);
    }

    public function update(Request $request, $id)
    {
        $post = Post::findOrFail($id);

        if ($post->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Tidak diizinkan mengubah post ini'], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $post->update($validated);

        return response()->json([
            'message' => 'Post berhasil diperbarui',
            'data' => $post->load('user:id,name,email'),
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $post = Post::findOrFail($id);

        if ($post->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Tidak diizinkan menghapus post ini'], 403);
        }

        $post->delete();

        return response()->json([
            'message' => 'Post berhasil dihapus',
        ]);
    }
}