'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

interface User {
  id: number;
  name: string;
  email: string;
}

interface Post {
  id: number;
  user_id: number;
  title: string;
  content: string;
  created_at: string;
  user: User;
}

export default function PostsPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [loading, setLoading] = useState(true);

  // State Modal Form (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!token || !storedUser) {
      router.replace('/login');
      return;
    }
    setCurrentUser(JSON.parse(storedUser));
  }, [router]);

  const fetchPosts = useCallback(async (page: number, limit: number) => {
    setLoading(true);
    try {
      const res = await apiFetch(`/posts?page=${page}&per_page=${limit}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.data);
        setCurrentPage(data.current_page);
        setLastPage(data.last_page);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchPosts(currentPage, perPage);
    }
  }, [currentUser, currentPage, perPage, fetchPosts]);

  const handleSignOut = async () => {
    await apiFetch('/logout', { method: 'POST' });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const openCreateModal = () => {
    setEditingPost(null);
    setTitle('');
    setContent('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (post: Post) => {
    setEditingPost(post);
    setTitle(post.title);
    setContent(post.content);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const endpoint = editingPost ? `/posts/${editingPost.id}` : '/posts';
      const method = editingPost ? 'PUT' : 'POST';

      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify({ title, content }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFormError(data.message || 'Gagal menyimpan post');
      } else {
        setIsModalOpen(false);
        fetchPosts(editingPost ? currentPage : 1, perPage);
      }
    } catch {
      setFormError('Terjadi kesalahan jaringan');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus post ini?')) return;
    const res = await apiFetch(`/posts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchPosts(currentPage, perPage);
    } else {
      const data = await res.json();
      alert(data.message || 'Gagal menghapus post');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <div className="navbar bg-base-100 shadow-sm px-6">
        <div className="flex-1">
          <span className="text-xl font-bold text-primary">Garuda Cyber Posts</span>
        </div>
        <div className="flex-none gap-4 items-center">
          {currentUser && (
            <span className="text-sm hidden sm:inline">
              Halo, <strong>{currentUser.name}</strong>
            </span>
          )}
          <button onClick={handleSignOut} className="btn btn-outline btn-error btn-sm">
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto max-w-4xl p-6 flex-1">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold">Daftar Post</h1>
          <div className="flex items-center gap-3">
            <select
              className="select select-bordered select-sm"
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={5}>5 / halaman</option>
              <option value={10}>10 / halaman</option>
            </select>
            <button onClick={openCreateModal} className="btn btn-primary btn-sm">
              + Tambah Post
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : posts.length === 0 ? (
          <div className="alert bg-base-100 shadow">
            <span>Belum ada post. Silakan buat post pertama Anda!</span>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const isOwner = currentUser?.id === post.user_id;
              return (
                <div key={post.id} className="card bg-base-100 shadow-md">
                  <div className="card-body">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h2 className="card-title text-lg">
                          <Link href={`/posts/${post.id}`} className="hover:text-primary">
                            {post.title}
                          </Link>
                        </h2>
                        <p className="text-xs text-base-content/60">
                          Oleh <span className="font-medium">{post.user?.name}</span> •{' '}
                          {new Date(post.created_at).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      {isOwner && <div className="badge badge-primary badge-outline">Milik Anda</div>}
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm">{post.content}</p>

                    <div className="card-actions justify-end mt-4">
                      <Link href={`/posts/${post.id}`} className="btn btn-ghost btn-sm">
                        Detail
                      </Link>
                      {isOwner && (
                        <>
                          <button
                            onClick={() => openEditModal(post)}
                            className="btn btn-warning btn-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(post.id)}
                            className="btn btn-error btn-sm"
                          >
                            Hapus
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {lastPage > 1 && (
          <div className="flex justify-center mt-8">
            <div className="join">
              <button
                className="join-item btn btn-sm"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                « Prev
              </button>
              <button className="join-item btn btn-sm btn-active">
                Halaman {currentPage} dari {lastPage}
              </button>
              <button
                className="join-item btn btn-sm"
                disabled={currentPage >= lastPage}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Next »
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal Tambah / Edit Post */}
      {isModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">
              {editingPost ? 'Edit Post' : 'Buat Post Baru'}
            </h3>
            {formError && <div className="alert alert-error text-sm py-2 mb-3">{formError}</div>}
            <form onSubmit={handleSubmitPost} className="space-y-4">
              <div className="form-control">
                <label className="label"><span className="label-text">Judul</span></label>
                <input
                  type="text"
                  className="input input-bordered w-full"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-control">
                <label className="label"><span className="label-text">Konten</span></label>
                <textarea
                  className="textarea textarea-bordered h-32 w-full"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                ></textarea>
              </div>
              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setIsModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? <span className="loading loading-spinner"></span> : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}