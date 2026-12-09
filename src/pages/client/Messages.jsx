import { useApp } from '../../state/AppState';
import { PageHeader } from '../../components/ui';
import { ThreadInbox } from '../company/Inbox';

export default function ClientMessages() {
  const { derived } = useApp();
  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة العميل / الجهة السياحية" title="الرسائل مع المصنع"
        subtitle="استفساراتكم وطلبات التعديل الخاصة على المنتجات والطلبات النشطة." />
      <ThreadInbox as="client" threads={derived.clientThreads} emptyText="ابدأ محادثة من صفحة أي منتج أو طلب عبر «تواصل مع المصنع / طلب تعديل خاص»." />
    </div>
  );
}
