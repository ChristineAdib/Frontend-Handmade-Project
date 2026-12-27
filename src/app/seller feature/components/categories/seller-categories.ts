import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CategoryService } from '../../../Categories/Services/category.service';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-seller-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './seller-categories.html',
  styleUrl: './seller-categories.css',
})
export class SellerCategories implements OnInit {
  protected readonly categoryService = inject(CategoryService);
  protected readonly langService = inject(LanguageService);
  private readonly fb = inject(FormBuilder);
  private readonly toastr = inject(ToastrService);

  readonly isSubmitting = signal<boolean>(false);
  readonly selectedImage = signal<File | null>(null);
  readonly imagePreview = signal<string | null>(null);
  readonly formError = signal<string | null>(null);

  readonly form = this.fb.group({
    nameEn: ['', [Validators.required, Validators.maxLength(100)]],
    nameAr: ['', [Validators.required, Validators.maxLength(100)]],
    parentId: [''],
  });

  ngOnInit(): void {
    this.categoryService.loadAll();
  }

  onImageSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.formError.set(
        this.langService.currentLang() === 'ar'
          ? 'يرجى اختيار ملف صورة صالح.'
          : 'Please select a valid image file.'
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.formError.set(
        this.langService.currentLang() === 'ar'
          ? 'حجم الصورة يجب ألا يتعدى 5 ميجابايت.'
          : 'Image size must not exceed 5MB.'
      );
      return;
    }

    this.formError.set(null);
    this.selectedImage.set(file);
    const reader = new FileReader();
    reader.onload = () => this.imagePreview.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  clearImage(): void {
    this.selectedImage.set(null);
    this.imagePreview.set(null);
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.formError.set(null);

    const { nameEn, nameAr, parentId } = this.form.value;
    const formData = new FormData();
    formData.append('NameEn', (nameEn ?? '').trim());
    formData.append('NameAr', (nameAr ?? '').trim());
    if (parentId) {
      formData.append('ParentId', parentId);
    }
    if (this.selectedImage()) {
      formData.append('ImageFile', this.selectedImage()!);
    }

    try {
      await this.categoryService.createCategory(formData);
      this.toastr.success(
        this.langService.currentLang() === 'ar'
          ? 'تمت إضافة الفئة بنجاح!'
          : 'Category added successfully!'
      );
      this.form.reset({ nameEn: '', nameAr: '', parentId: '' });
      this.clearImage();
    } catch (err: any) {
      const msg =
        err?.error?.message ||
        (Array.isArray(err?.error) ? err.error[0] : null) ||
        (this.langService.currentLang() === 'ar'
          ? 'فشل إضافة الفئة. تأكد من الصلاحيات أو البيانات.'
          : 'Failed to create category. Please try again.');
      this.formError.set(msg);
      this.toastr.error(msg);
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
