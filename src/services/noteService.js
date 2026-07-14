import { supabase } from './supabase';

/**
 * Fetch all notes for the authenticated user, ordered by created_at descending
 * @returns {Promise<{data: any[] | null, error: any}>}
 */
export const getNotes = async () => {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .order('created_at', { ascending: false });
  return { data, error };
};

/**
 * Upload a file to Supabase Storage in the 'learning-notes' bucket
 * @param {File} file 
 * @param {string} userId 
 * @returns {Promise<{publicUrl: string | null, fileType: string | null, error: any}>}
 */
export const uploadFile = async (file, userId) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const { data, error: uploadError } = await supabase.storage
      .from('learning-notes')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      return { publicUrl: null, fileType: null, error: uploadError };
    }

    const { data: { publicUrl } } = supabase.storage
      .from('learning-notes')
      .getPublicUrl(filePath);

    return { publicUrl, fileType: file.type, error: null };
  } catch (error) {
    return { publicUrl: null, fileType: null, error };
  }
};

/**
 * Create a new learning note, optionally uploading a file first
 * @param {object} noteData { title, material, content }
 * @param {File | null} file 
 * @param {string} userId 
 * @returns {Promise<{data: any, error: any}>}
 */
export const createNote = async (noteData, file, userId) => {
  let file_url = null;
  let file_type = null;

  if (file) {
    const { publicUrl, fileType, error: uploadError } = await uploadFile(file, userId);
    if (uploadError) {
      return { data: null, error: uploadError };
    }
    file_url = publicUrl;
    file_type = fileType;
  }

  const { data, error } = await supabase
    .from('notes')
    .insert([
      {
        title: noteData.title,
        material: noteData.material,
        content: noteData.content,
        file_url,
        file_type,
        user_id: userId
      }
    ])
    .select();

  return { data, error };
};

/**
 * Delete a note and its associated file from storage
 * @param {string} noteId 
 * @param {string | null} fileUrl 
 * @returns {Promise<{success: boolean, error: any}>}
 */
export const deleteNote = async (noteId, fileUrl) => {
  // If there is an associated file, delete it from storage first
  if (fileUrl) {
    try {
      // Extract the relative path from the public URL
      // The public URL looks like: https://[project_id].supabase.co/storage/v1/object/public/learning-notes/[user_id]/[filename]
      const parts = fileUrl.split('/storage/v1/object/public/learning-notes/');
      if (parts.length > 1) {
        const filePath = decodeURIComponent(parts[1]);
        await supabase.storage
          .from('learning-notes')
          .remove([filePath]);
      }
    } catch (err) {
      console.error('Failed to delete file from storage:', err);
    }
  }

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId);

  return { success: !error, error };
};
