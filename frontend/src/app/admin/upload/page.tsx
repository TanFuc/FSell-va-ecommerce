'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Copy, Check, Upload } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { toast } from '@/hooks/useToast';

interface UploadedFile {
  url: string;
  copied: boolean;
}

export default function AdminUploadPage(): React.JSX.Element {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [folder, setFolder] = useState<string>('products');

  const handleUploadComplete = (urls: string[]): void => {
    setUploadedFiles((prev) => [
      ...urls.map((url) => ({ url, copied: false })),
      ...prev,
    ]);
  };

  const copyToClipboard = async (url: string, index: number): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url);
      setUploadedFiles((prev) =>
        prev.map((file, i) => (i === index ? { ...file, copied: true } : file))
      );
      toast({ title: 'Da sao chep URL', variant: 'success' });
      setTimeout(() => {
        setUploadedFiles((prev) =>
          prev.map((file, i) => (i === index ? { ...file, copied: false } : file))
        );
      }, 2000);
    } catch {
      toast({ title: 'Khong the sao chep', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Upload</h1>
        <p className="text-muted-foreground">Upload hinh anh len he thong</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chon thu muc</CardTitle>
        </CardHeader>
        <CardContent>
          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="h-10 w-full max-w-xs rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="products">San pham</option>
            <option value="categories">Danh muc</option>
            <option value="banners">Banner</option>
            <option value="avatars">Avatar</option>
            <option value="pages">Trang noi dung</option>
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upload hinh anh</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUploader
            value={[]}
            onChange={handleUploadComplete}
            folder={folder as 'products' | 'categories' | 'banners' | 'avatars' | 'pages'}
            maxFiles={10}
          />
        </CardContent>
      </Card>

      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Hinh anh da upload ({uploadedFiles.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {uploadedFiles.map((file, index) => (
                <div key={file.url} className="group relative overflow-hidden rounded-lg border">
                  <div className="aspect-square">
                    <img
                      src={file.url}
                      alt={`Uploaded ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => copyToClipboard(file.url, index)}
                    >
                      {file.copied ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          Da sao chep
                        </>
                      ) : (
                        <>
                          <Copy className="mr-2 h-4 w-4" />
                          Sao chep URL
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
