-- Create storage bucket for project images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('projects', 'projects', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for public access
CREATE POLICY "Public Access" ON storage.objects
FOR ALL USING (bucket_id = 'projects');

-- Allow public uploads to projects bucket
CREATE POLICY "Allow public uploads" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'projects');

-- Allow public updates to projects bucket
CREATE POLICY "Allow public updates" ON storage.objects
FOR UPDATE USING (bucket_id = 'projects');

-- Allow public deletes from projects bucket
CREATE POLICY "Allow public deletes" ON storage.objects
FOR DELETE USING (bucket_id = 'projects');