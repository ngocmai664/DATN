import AdminLayout from '../../components/AdminLayout';

export default function Dashboard() {
    return (
        <AdminLayout>
            <div className="text-gray-500 text-center mt-20">
                <h2 className="text-2xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    Dashboard
                </h2>
                <p className="mt-2 text-sm">Nội dung dashboard sẽ hiển thị tại đây.</p>
            </div>
        </AdminLayout>
    );
}
