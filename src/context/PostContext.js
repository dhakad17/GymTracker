import React, { createContext, useState, useEffect } from 'react';
import client from '../api/client';

export const PostContext = createContext();

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);

  const fetchFeed = async () => {
    try {
      const res = await client.get('/feed');
      setPosts(res.data.posts || []);
    } catch (err) {
      console.log('Ensure backend server is running for feed loading.');
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const addPost = async () => {
    await fetchFeed();
  };

  const likePost = async (postId) => {
    try {
      await client.post(`/posts/${postId}/like`);
      await fetchFeed();
    } catch (e) {
      console.log('Failed to like', e);
    }
  };

  const commentPost = async (postId, text) => {
    try {
      await client.post(`/posts/${postId}/comment`, { text });
      await fetchFeed();
    } catch (e) {
      console.log('Failed to comment', e);
    }
  };

  return (
    <PostContext.Provider value={{ posts, addPost, fetchFeed, likePost, commentPost }}>
      {children}
    </PostContext.Provider>
  );
};
