import {
  ChangeDetectorRef,
  Component,
  NgZone,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {
  BadgeComponent,
  ButtonComponent,
  Legal3dSceneComponent,
  ModalCustomComponent,
  ScrollRevealDirective,
  ScrollToTopComponent,
  SelectDropdownComponent,
  SelectOption,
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
}

export interface ShowcaseSlide {
  id: 'rag' | 'pdf' | 'repo';
  tabLabel: string;
  backdropUrl: string;
  badgeText: string;
  ctaLabel: string;
  ctaRoute: string;
}

export interface FeatureHighlightStep {
  id: string;
  icon: string;
  text: string;
  cardBg: string;
  buttonLabel: string;
  buttonIcon: string;
  previewCaption: string;
  route: string;
}

export interface TrustStandardCard {
  title: string;
  description: string;
  iconType: 'ssl' | 'pdf' | 'law' | 'privacy';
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
    ScrollRevealDirective,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit, OnDestroy {
  readonly authService = inject(AuthService);
  private readonly documentService = inject(DocumentService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngZone = inject(NgZone);

  // =========================================================================
  // IVO.AI STYLE 3-TAB ANIMATED SHOWCASE STAGE
  // =========================================================================
  readonly showcaseSlides: ShowcaseSlide[] = [
    {
      id: 'rag',
      tabLabel: 'Trích dẫn chuẩn xác theo Luật Việt Nam',
      backdropUrl: '/images/ivo-backdrop-2.jpg',
      badgeText: 'Trợ lý Pháp lý AI (RAG)',
      ctaLabel: 'Mở Trợ lý AI',
      ctaRoute: '/chat',
    },
    {
      id: 'pdf',
      tabLabel: 'Kiểm tra từng điều khoản hợp đồng PDF',
      backdropUrl: '/images/ivo-backdrop-3.jpg',
      badgeText: 'Phân tích Tài liệu PDF',
      ctaLabel: 'Phân tích PDF ngay',
      ctaRoute: '/chat-pdf',
    },
    {
      id: 'repo',
      tabLabel: 'Tổng hợp toàn bộ văn bản & Tư vấn 1-1',
      backdropUrl: '/images/ivo-backdrop-1.jpg',
      badgeText: 'Kho Luật & Luật sư',
      ctaLabel: 'Khám phá Kho Luật',
      ctaRoute: '#latest-documents-section',
    },
  ];

  activeSlideIndex = 0;
  slideProgress = 0;
  isShowcasePaused = false;
  private rafId: number | null = null;
  private lastTickTime = 0;
  private readonly slideDurationMs = 6000;

  // =========================================================================
  // INTERACTIVE FEATURE SPOTLIGHT SWITCHER (IVO.AI SCREENSHOT 5)
  // =========================================================================
  readonly featureSteps: FeatureHighlightStep[] = [
    {
      id: 'ai-rag',
      icon: 'bi-journal-check',
      text: 'Đặt câu hỏi pháp lý tự nhiên, đối chiếu trực tiếp với kho văn bản quy phạm pháp luật Việt Nam có hiệu lực.',
      cardBg: '#b89aa8',
      buttonLabel: 'Hỏi Trợ lý AI (RAG)',
      buttonIcon: 'bi-stars',
      previewCaption: 'Truy xuất điều khoản chính xác theo ngữ cảnh Vector RAG',
      route: '/chat',
    },
    {
      id: 'pdf-review',
      icon: 'bi-file-earmark-bar-graph',
      text: 'Tải lên hợp đồng hoặc nghị định PDF để tóm tắt cấu trúc, đánh dấu điểm bất lợi và trích xuất trang tham chiếu.',
      cardBg: '#9aa893',
      buttonLabel: 'Phân tích Hợp đồng PDF',
      buttonIcon: 'bi-file-earmark-richtext',
      previewCaption: 'Đọc hiểu hàng chục trang tài liệu chỉ trong vài giây',
      route: '/chat-pdf',
    },
    {
      id: 'community-lawyer',
      icon: 'bi-check-circle',
      text: 'Đăng bài thảo luận trên Diễn đàn có AI kiểm duyệt hoặc kết nối nhắn tin trực tiếp 1-1 với Luật sư chuyên ngành.',
      cardBg: '#9faab8',
      buttonLabel: 'Kết nối Cộng đồng & Luật sư',
      buttonIcon: 'bi-people',
      previewCaption: 'Tư vấn chuyên sâu từ mạng lưới luật sư hành nghề',
      route: '/forum',
    },
  ];
  activeFeatureIndex = 1;

  // =========================================================================
  // TRUST & SECURITY 4-CARD GRID (IVO.AI SCREENSHOT 8 — "Secure and compliant")
  // =========================================================================
  readonly trustStandards: TrustStandardCard[] = [
    {
      title: 'Bảo mật Phiên làm việc',
      description: 'Xác thực JWT và mã hóa luồng trao đổi giúp bảo vệ toàn bộ lịch sử tra cứu pháp lý của bạn.',
      iconType: 'ssl',
    },
    {
      title: 'Cách ly Tài liệu PDF',
      description: 'Hợp đồng và văn bản PDF tải lên được xử lý tách biệt theo từng phiên làm việc cá nhân.',
      iconType: 'pdf',
    },
    {
      title: 'Chuẩn Văn bản Việt Nam',
      description: 'Kho dữ liệu RAG đối chiếu trực tiếp điều khoản từ hệ thống văn bản pháp luật chính thống.',
      iconType: 'law',
    },
    {
      title: 'Quyền riêng tư Dữ liệu',
      description: 'Không chia sẻ công khai nội dung hợp đồng hay câu hỏi tư vấn riêng tư với bên thứ ba.',
      iconType: 'privacy',
    },
  ];

  // Search & Filter models
  heroSearchKeyword = '';
  docSearchKeyword = '';
  selectedDocTypeValue: any = 'all';

  readonly docTypeOptions: SelectOption[] = [
    { label: 'Tất cả loại văn bản', value: 'all' },
    { label: 'Nghị quyết', value: 'Nghị quyết' },
    { label: 'Quyết định', value: 'Quyết định' },
    { label: 'Kế hoạch', value: 'Kế hoạch' },
    { label: 'Chỉ thị', value: 'Chỉ thị' },
    { label: 'Thông tư', value: 'Thông tư' },
  ];

  stats = [
    { value: '50', label: 'Văn bản pháp luật' },
    { value: '13', label: 'Cơ quan ban hành' },
    { value: '50', label: 'Văn bản hiệu lực' },
    { value: '24/7', label: 'Trợ lý AI RAG' },
  ];

  readonly categories: CategoryItem[] = [
    { id: '1', tag: 'Hành chính', name: 'Bộ máy hành chính', searchKeyword: 'hành chính', icon: 'bi-building', count: 10, percent: 20.0 },
    { id: '2', tag: 'Ngân sách', name: 'Tài chính nhà nước', searchKeyword: 'tài chính', icon: 'bi-safe2', count: 10, percent: 20.0 },
    { id: '3', tag: 'Thuế & Phí', name: 'Thuế - Phí - Lệ phí', searchKeyword: 'phí', icon: 'bi-receipt', count: 9, percent: 18.0 },
    { id: '4', tag: 'Doanh nghiệp', name: 'Thương mại', searchKeyword: 'thương mại', icon: 'bi-briefcase', count: 5, percent: 10.0 },
    { id: '5', tag: 'Dự án', name: 'Đầu tư công', searchKeyword: 'đầu tư', icon: 'bi-graph-up-arrow', count: 3, percent: 6.0 },
    { id: '6', tag: 'Đất đai', name: 'Bất động sản', searchKeyword: 'đất', icon: 'bi-houses', count: 3, percent: 6.0 },
    { id: '7', tag: 'Đào tạo', name: 'Giáo dục', searchKeyword: 'giáo dục', icon: 'bi-mortarboard', count: 2, percent: 4.0 },
    { id: '8', tag: 'Môi trường', name: 'Tài nguyên', searchKeyword: 'môi trường', icon: 'bi-globe-asia-australia', count: 2, percent: 4.0 },
  ];

  popularAgencies: AgencyItem[] = [
    { id: 'ag-1', name: 'Tỉnh An Giang', count: 13, percent: 65 },
    { id: 'ag-2', name: 'Tỉnh Đồng Tháp', count: 11, percent: 55 },
    { id: 'ag-3', name: 'Tỉnh Lai Châu', count: 11, percent: 55 },
    { id: 'ag-4', name: 'Tỉnh Bình Định', count: 3, percent: 15 },
    { id: 'ag-5', name: 'Tỉnh Quảng Nam', count: 3, percent: 15 },
  ];

  popularDocTypes: DocTypeSummary[] = [
    { name: 'Nghị quyết', count: 36, icon: 'bi bi-file-text' },
    { name: 'Quyết định', count: 11, icon: 'bi bi-check2-circle' },
    { name: 'Kế hoạch', count: 2, icon: 'bi bi-calendar3' },
    { name: 'Chỉ thị', count: 1, icon: 'bi bi-exclamation-triangle' },
  ];

  allDocuments: LegalDocumentItem[] = [];
  isLoadingDocuments = true;

  currentPage = 1;
  readonly pageSize = 8;

  isDetailModalOpen = false;
  selectedDoc: LegalDocumentItem | null = null;

  ngOnInit(): void {
    this.loadDocumentsFromCSV();
    this.startSlideTimer();
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
  }

  private startSlideTimer(): void {
    if (typeof window === 'undefined') return;
    this.lastTickTime = performance.now();

    this.ngZone.runOutsideAngular(() => {
      const tick = (now: number) => {
        const delta = now - this.lastTickTime;
        this.lastTickTime = now;

        if (!this.isShowcasePaused) {
          this.slideProgress += (delta / this.slideDurationMs) * 100;
          if (this.slideProgress >= 100) {
            this.slideProgress = 0;
            this.activeSlideIndex = (this.activeSlideIndex + 1) % this.showcaseSlides.length;
          }
          this.ngZone.run(() => this.cdr.markForCheck());
        }

        this.rafId = requestAnimationFrame(tick);
      };

      this.rafId = requestAnimationFrame(tick);
    });
  }

  selectSlide(index: number): void {
    this.activeSlideIndex = index;
    this.slideProgress = 0;
    this.lastTickTime = performance.now();
  }

  pauseShowcase(paused: boolean): void {
    this.isShowcasePaused = paused;
    this.lastTickTime = performance.now();
  }

  selectFeatureStep(index: number): void {
    this.activeFeatureIndex = index;
  }

  get activeSlide(): ShowcaseSlide {
    return this.showcaseSlides[this.activeSlideIndex];
  }

  get activeFeature(): FeatureHighlightStep {
    return this.featureSteps[this.activeFeatureIndex];
  }

  handleSlideAction(slide: ShowcaseSlide): void {
    if (slide.ctaRoute.startsWith('#')) {
      this.scrollToElement(slide.ctaRoute.slice(1));
    } else {
      this.router.navigate([slide.ctaRoute]);
    }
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
