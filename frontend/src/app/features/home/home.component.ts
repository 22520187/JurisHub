import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {
  BadgeComponent,
  ButtonComponent,
  Legal3dSceneComponent,
  ModalCustomComponent,
  ScrollToTopComponent,
  SelectDropdownComponent,
  SelectOption,
  Tilt3dDirective,
} from '../../shared/components';
import { AuthService } from '../../core/services/auth.service';
import {
  AgencyItem,
  DocTypeSummary,
  DocumentService,
  LegalDocumentItem,
} from '../../core/services/document.service';

export interface CategoryItem {
  id: string;
  tag: string;
  name: string;
  searchKeyword: string;
  icon: string;
  count: number;
  percent: number;
  tagBg?: string;
  tagColor?: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonComponent,
    BadgeComponent,
    SelectDropdownComponent,
    ScrollToTopComponent,
    ModalCustomComponent,
    Legal3dSceneComponent,
    Tilt3dDirective,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly documentService = inject(DocumentService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  // Search models
  heroSearchKeyword = '';
  docSearchKeyword = '';
  selectedDocTypeValue: any = 'all';

  // Quick trending search tags in Hero
  readonly quickSearchTags: string[] = [
    'Nghị quyết',
    'Quyết định',
    'Ngân sách',
    'Tỉnh An Giang',
    'Đầu tư công',
  ];

  // Dropdown options
  readonly docTypeOptions: SelectOption[] = [
    { label: 'Tất cả loại văn bản', value: 'all' },
    { label: 'Nghị quyết', value: 'Nghị quyết' },
    { label: 'Quyết định', value: 'Quyết định' },
    { label: 'Kế hoạch', value: 'Kế hoạch' },
    { label: 'Chỉ thị', value: 'Chỉ thị' },
    { label: 'Thông tư', value: 'Thông tư' },
  ];

  // News ticker
  readonly breakingNews = {
    badge: 'MỚI CẬP NHẬT',
    content: 'Cập nhật Kho dữ liệu Pháp luật & Trợ lý AI RAG 2026: Tra cứu điều khoản và phân tích hợp đồng tức thì',
    link: '#',
  };

  // Stats Bar (Tự động cập nhật từ dữ liệu CSV)
  stats = [
    { value: '50+', label: 'Văn bản chính thống', icon: 'bi-journal-richtext', sub: 'Chuẩn hóa dữ liệu số' },
    { value: '13', label: 'Cơ quan ban hành', icon: 'bi-bank2', sub: 'Trung ương & Địa phương' },
    { value: '50', label: 'Văn bản hiệu lực', icon: 'bi-shield-check', sub: 'Đối chiếu RAG tự động' },
    { value: '24/7', label: 'Trợ lý Pháp lý AI', icon: 'bi-stars', sub: 'Phản hồi trong < 2 giây' },
  ];

  // Quy trình 3 bước
  readonly workflowSteps = [
    {
      step: '01',
      icon: 'bi-cloud-arrow-up',
      title: 'Đặt câu hỏi hoặc tải hợp đồng PDF',
      desc: 'Nhập tình huống pháp lý bằng ngôn ngữ tự nhiên hoặc kéo thả file hợp đồng, nghị định PDF lên hệ thống.',
    },
    {
      step: '02',
      icon: 'bi-cpu',
      title: 'AI RAG đối chiếu Kho Luật Việt Nam',
      desc: 'Công cụ Vector Search truy xuất chính xác điều, khoản, điểm có hiệu lực và tóm tắt rủi ro pháp lý quan trọng.',
    },
    {
      step: '03',
      icon: 'bi-person-check',
      title: 'Nhận căn cứ chuẩn & Kết nối Luật sư',
      desc: 'Kiểm chứng trực tiếp nguồn văn bản gốc, thảo luận cùng cộng đồng hoặc nhắn tin 1-1 với luật sư chuyên môn.',
    },
  ];

  // Lĩnh vực pháp luật (8 categories với icon & từ khóa chuẩn)
  readonly categories: CategoryItem[] = [
    {
      id: '1',
      tag: 'Hành chính công',
      name: 'Bộ máy hành chính',
      searchKeyword: 'hành chính',
      icon: 'bi-building-check',
      count: 10,
      percent: 20.0,
      tagBg: '#ecfdf5',
      tagColor: '#065f56',
    },
    {
      id: '2',
      tag: 'Ngân sách',
      name: 'Tài chính nhà nước',
      searchKeyword: 'tài chính',
      icon: 'bi-safe2',
      count: 10,
      percent: 20.0,
      tagBg: '#fefaf0',
      tagColor: '#9a6f1e',
    },
    {
      id: '3',
      tag: 'Thuế & Phí',
      name: 'Thuế - Phí - Lệ phí',
      searchKeyword: 'phí',
      icon: 'bi-receipt-cutoff',
      count: 9,
      percent: 18.0,
      tagBg: '#eff6ff',
      tagColor: '#1d4ed8',
    },
    {
      id: '4',
      tag: 'Kinh doanh',
      name: 'Thương mại & Doanh nghiệp',
      searchKeyword: 'thương mại',
      icon: 'bi-briefcase',
      count: 5,
      percent: 10.0,
      tagBg: '#f0fdf4',
      tagColor: '#15803d',
    },
    {
      id: '5',
      tag: 'Dự án & Vốn',
      name: 'Đầu tư phát triển',
      searchKeyword: 'đầu tư',
      icon: 'bi-graph-up-arrow',
      count: 3,
      percent: 6.0,
      tagBg: '#fef3c7',
      tagColor: '#b45309',
    },
    {
      id: '6',
      tag: 'Đất đai',
      name: 'Đất đai & Bất động sản',
      searchKeyword: 'đất',
      icon: 'bi-houses',
      count: 3,
      percent: 6.0,
      tagBg: '#f3e8ff',
      tagColor: '#6d28d9',
    },
    {
      id: '7',
      tag: 'Đào tạo',
      name: 'Giáo dục & Nhân lực',
      searchKeyword: 'giáo dục',
      icon: 'bi-mortarboard',
      count: 2,
      percent: 4.0,
      tagBg: '#fce7f3',
      tagColor: '#be185d',
    },
    {
      id: '8',
      tag: 'Môi trường',
      name: 'Tài nguyên - Môi trường',
      searchKeyword: 'môi trường',
      icon: 'bi-globe-asia-australia',
      count: 2,
      percent: 4.0,
      tagBg: '#e0f2fe',
      tagColor: '#0369a1',
    },
  ];

  // Cơ quan ban hành phổ biến
  popularAgencies: AgencyItem[] = [
    { id: 'ag-1', name: 'Tỉnh An Giang', count: 13, percent: 65 },
    { id: 'ag-2', name: 'Tỉnh Đồng Tháp', count: 11, percent: 55 },
    { id: 'ag-3', name: 'Tỉnh Lai Châu', count: 11, percent: 55 },
    { id: 'ag-4', name: 'Tỉnh Bình Định', count: 3, percent: 15 },
    { id: 'ag-5', name: 'Tỉnh Quảng Nam', count: 3, percent: 15 },
  ];

  // Loại văn bản phổ biến
  popularDocTypes: DocTypeSummary[] = [
    { name: 'Nghị quyết', count: 36, icon: 'bi bi-file-text' },
    { name: 'Quyết định', count: 11, icon: 'bi bi-check2-circle' },
    { name: 'Kế hoạch', count: 2, icon: 'bi bi-calendar3' },
    { name: 'Chỉ thị', count: 1, icon: 'bi bi-exclamation-triangle' },
  ];

  allDocuments: LegalDocumentItem[] = [];
  isLoadingDocuments = true;

  // Pagination
  currentPage = 1;
  readonly pageSize = 8;

  // Modal xem chi tiết
  isDetailModalOpen = false;
  selectedDoc: LegalDocumentItem | null = null;

  ngOnInit(): void {
    this.loadDocumentsFromCSV();
  }

  loadDocumentsFromCSV(): void {
    this.isLoadingDocuments = true;
    this.documentService.getDocuments().subscribe({
      next: (docs) => {
        this.allDocuments = docs;
        this.isLoadingDocuments = false;

        this.stats[0].value = String(docs.length);
        const activeDocs = docs.filter(
          (d) => !d.status || !d.status.toLowerCase().includes('hết hiệu lực')
        ).length;
        this.stats[2].value = String(activeDocs || docs.length);

        this.computeAgencies(docs);
        this.computeDocTypes(docs);

        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Lỗi khi đọc file CSV văn bản pháp luật:', err);
        this.isLoadingDocuments = false;
        this.cdr.markForCheck();
      },
    });
  }

  private computeAgencies(docs: LegalDocumentItem[]): void {
    const agencyMap = new Map<string, number>();
    docs.forEach((d) => {
      if (d.agency) {
        agencyMap.set(d.agency, (agencyMap.get(d.agency) || 0) + 1);
      }
    });

    this.stats[1].value = String(agencyMap.size);

    const sorted = Array.from(agencyMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const maxCount = sorted.length > 0 ? sorted[0][1] : 1;
    this.popularAgencies = sorted.map(([name, count], idx) => ({
      id: `ag-${idx}`,
      name,
      count,
      percent: Math.round((count / maxCount) * 100),
    }));
  }

  private computeDocTypes(docs: LegalDocumentItem[]): void {
    const typeMap = new Map<string, number>();
    docs.forEach((d) => {
      if (d.type) {
        typeMap.set(d.type, (typeMap.get(d.type) || 0) + 1);
      }
    });

    const iconMap: Record<string, string> = {
      'Nghị quyết': 'bi bi-file-text',
      'Quyết định': 'bi bi-check2-circle',
      'Kế hoạch': 'bi bi-calendar3',
      'Chỉ thị': 'bi bi-exclamation-triangle',
      'Thông tư': 'bi bi-file-earmark-ruled',
    };

    const sorted = Array.from(typeMap.entries()).sort((a, b) => b[1] - a[1]);
    this.popularDocTypes = sorted.map(([name, count]) => ({
      name,
      count,
      icon: iconMap[name] || 'bi bi-file-earmark-text',
    }));
  }

  get hasActiveFilter(): boolean {
    return (
      Boolean((this.docSearchKeyword || '').trim()) ||
      (this.selectedDocTypeValue && this.selectedDocTypeValue !== 'all')
    );
  }

  resetFilters(): void {
    this.docSearchKeyword = '';
    this.heroSearchKeyword = '';
    this.selectedDocTypeValue = 'all';
    this.currentPage = 1;
  }

  get filteredDocuments(): LegalDocumentItem[] {
    let list = this.allDocuments;
    const query = (this.docSearchKeyword || '').trim().toLowerCase();

    if (query) {
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(query) ||
          d.code.toLowerCase().includes(query) ||
          d.agency.toLowerCase().includes(query) ||
          d.signer.toLowerCase().includes(query) ||
          d.excerpt.toLowerCase().includes(query)
      );
    }

    if (this.selectedDocTypeValue && this.selectedDocTypeValue !== 'all') {
      list = list.filter((d) => d.type === this.selectedDocTypeValue);
    }

    return list;
  }

  get paginatedDocuments(): LegalDocumentItem[] {
    const filtered = this.filteredDocuments;
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return filtered.slice(startIndex, startIndex + this.pageSize);
  }

  get totalPages(): number {
    const total = Math.ceil(this.filteredDocuments.length / this.pageSize);
    return total > 0 ? total : 1;
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  onHeroSearch(): void {
    if (this.heroSearchKeyword.trim()) {
      this.docSearchKeyword = this.heroSearchKeyword.trim();
    }
    this.currentPage = 1;
    this.scrollToElement('latest-documents-section');
  }

  applyQuickTag(tag: string): void {
    this.heroSearchKeyword = tag;
    this.docSearchKeyword = tag;
    this.currentPage = 1;
    this.scrollToElement('latest-documents-section');
  }

  scrollToElement(elementId: string): void {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  onDocTypeFilterChange(selected: any): void {
    this.selectedDocTypeValue = selected || 'all';
    this.currentPage = 1;
  }

  filterByCategory(cat: CategoryItem): void {
    this.docSearchKeyword = cat.searchKeyword || cat.name;
    this.currentPage = 1;
    this.scrollToElement('latest-documents-section');
  }

  filterByAgency(agency: AgencyItem): void {
    this.docSearchKeyword = agency.name;
    this.currentPage = 1;
    this.scrollToElement('latest-documents-section');
  }

  filterByDocTypeSummary(type: DocTypeSummary): void {
    this.selectedDocTypeValue = type.name;
    this.currentPage = 1;
    this.scrollToElement('latest-documents-section');
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.scrollToElement('latest-documents-section');
    }
  }

  handleViewDetail(doc: LegalDocumentItem): void {
    this.selectedDoc = doc;
    this.isDetailModalOpen = true;
  }

  closeDetailModal(): void {
    this.isDetailModalOpen = false;
    this.selectedDoc = null;
  }

  handleDownload(doc: LegalDocumentItem): void {
    const filename = `${doc.code.replace(/[^a-zA-Z0-9_-]/g, '_') || 'van_ban'}.txt`;
    const content = `TIÊU ĐỀ: ${doc.title}\nSỐ HIỆU: ${doc.code}\nLOẠI: ${doc.type}\nCƠ QUAN BAN HÀNH: ${doc.agency}\nNGƯỜI KÝ: ${doc.signer}\nNGÀY BAN HÀNH: ${doc.issuedDate}\n\nNỘI DUNG:\n${doc.cleanedContent || doc.excerpt}`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  handleSource(doc: LegalDocumentItem): void {
    if (doc.link) {
      window.open(doc.link, '_blank');
    }
  }

  handleQuickAction(action: string): void {
    switch (action) {
      case 'question':
        this.router.navigate(['/forum/create']);
        break;
      case 'ai-lawyer':
        this.router.navigate(['/chat']);
        break;
      case 'chat-pdf':
        this.router.navigate(['/chat-pdf']);
        break;
      case 'search-doc':
        this.scrollToElement('latest-documents-section');
        break;
      case 'find-lawyer':
        this.router.navigate(['/message']);
        break;
      default:
        break;
    }
  }
}
