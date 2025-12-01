import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { ArrowLeft, Edit, Package } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface Product {
  id: number;
  kreamId: string | null;
  brand: string | null;
  name: string | null;
  nameKo: string | null;
  thumbnailUrl: string | null;
  detailUrl: string | null;
  category: string | null;
  createdAt: Date;
}

export default function AdminProducts() {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({ name: "", nameKo: "", thumbnailUrl: "" });

  const { data: products, isLoading, refetch } = trpc.admin.products.useQuery({ limit: 100 });

  const updateMutation = trpc.admin.updateProduct.useMutation({
    onSuccess: () => {
      toast.success("제품 정보 수정 완료");
      setEditingProduct(null);
      refetch();
    },
    onError: (error) => {
      toast.error("수정 실패", { description: error.message });
    },
  });

  const handleEditClick = (product: Product) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name || "",
      nameKo: product.nameKo || "",
      thumbnailUrl: product.thumbnailUrl || "",
    });
  };

  const handleSave = () => {
    if (!editingProduct) return;

    const updates: { name?: string; nameKo?: string; thumbnailUrl?: string } = {};
    if (editForm.name !== editingProduct.name) updates.name = editForm.name;
    if (editForm.nameKo !== editingProduct.nameKo) updates.nameKo = editForm.nameKo;
    if (editForm.thumbnailUrl !== editingProduct.thumbnailUrl) updates.thumbnailUrl = editForm.thumbnailUrl;

    if (Object.keys(updates).length === 0) {
      toast.info("변경된 내용이 없습니다");
      return;
    }

    updateMutation.mutate({
      productId: editingProduct.id,
      ...updates,
    });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* 헤더 */}
      <header className="border-b border-[var(--border)] bg-[var(--bg-secondary)]">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">제품 관리</h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">등록된 제품 정보 수정</p>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="container mx-auto px-4 py-8">
        <Card className="bg-[var(--bg-secondary)] border-[var(--border)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              전체 제품 목록 (최대 100개)
            </CardTitle>
            <CardDescription>제품명과 이미지를 수정할 수 있습니다</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-[var(--text-secondary)]">로딩 중...</div>
            ) : products && products.length === 0 ? (
              <div className="text-center py-8 text-[var(--text-secondary)]">등록된 제품이 없습니다</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>이미지</TableHead>
                      <TableHead>브랜드</TableHead>
                      <TableHead>제품명 (영문)</TableHead>
                      <TableHead>제품명 (한글)</TableHead>
                      <TableHead>등록일</TableHead>
                      <TableHead className="text-right">액션</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products?.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          {product.thumbnailUrl ? (
                            <img
                              src={product.thumbnailUrl}
                              alt={product.nameKo || product.name || "제품 이미지"}
                              className="w-16 h-16 object-cover rounded"
                            />
                          ) : (
                            <div className="w-16 h-16 bg-muted rounded flex items-center justify-center">
                              <Package className="w-6 h-6 text-muted-foreground" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{product.brand}</TableCell>
                        <TableCell className="max-w-xs truncate">{product.name}</TableCell>
                        <TableCell className="max-w-xs truncate">{product.nameKo}</TableCell>
                        <TableCell>{new Date(product.createdAt).toLocaleDateString("ko-KR")}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" onClick={() => handleEditClick(product)}>
                            <Edit className="w-4 h-4 mr-2" />
                            수정
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* 수정 다이얼로그 */}
      <Dialog open={!!editingProduct} onOpenChange={(open) => !open && setEditingProduct(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>제품 정보 수정</DialogTitle>
            <DialogDescription>제품명과 이미지 URL을 수정할 수 있습니다</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* 현재 이미지 미리보기 */}
            {editForm.thumbnailUrl && (
              <div className="flex justify-center">
                <img
                  src={editForm.thumbnailUrl}
                  alt="미리보기"
                  className="w-32 h-32 object-cover rounded border border-[var(--border)]"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="name">제품명 (영문)</Label>
              <Input
                id="name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Nike Air Force 1 '07"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="nameKo">제품명 (한글)</Label>
              <Input
                id="nameKo"
                value={editForm.nameKo}
                onChange={(e) => setEditForm({ ...editForm, nameKo: e.target.value })}
                placeholder="나이키 에어포스 1 '07"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="thumbnailUrl">이미지 URL</Label>
              <Input
                id="thumbnailUrl"
                value={editForm.thumbnailUrl}
                onChange={(e) => setEditForm({ ...editForm, thumbnailUrl: e.target.value })}
                placeholder="https://example.com/image.jpg"
              />
              <p className="text-xs text-[var(--text-secondary)]">
                KREAM 제품 이미지 URL 또는 외부 이미지 URL을 입력하세요
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingProduct(null)}>
              취소
            </Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
