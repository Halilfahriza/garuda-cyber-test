'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

interface PostDetail {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await apiFetch(`/posts/${params.id}`);
        if (res.ok) {
          const json = await res.json();
          setPost(json.data);
        } else {
          router.replace('/posts');
        }
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchDetail();
  }, [params.id, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen p-6">
      <div className="container mx-auto max-w-3xl">
        <Link href="/posts" className="btn btn-ghost btn-sm mb-4">
          ← Kembali ke Daftar Post
        </Link>

        <article className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h1 className="card-title text-3xl font-bold">{post.title}</h1>
            <div className="text-sm text-base-content/60 border-b pb-4 mb-4">
              Ditulis oleh <strong>{post.user.name}</strong> ({post.user.email}) •{' '}
              {new Date(post.created_at).toLocaleString('id-ID')}
            </div>
            <div className="whitespace-pre-line leading-relaxed text-base">
              {post.content}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}