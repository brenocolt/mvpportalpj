import { PointsHeader } from "./components/points-header"
import { PointsStats } from "./components/points-stats"
import { TopOffenders } from "./components/top-offenders"
import { RemovalRequests } from "./components/removal-requests"
import { RecentHistory } from "./components/recent-history"
import { RemovalHistory } from "./components/removal-history"

export default function PointsManagementPage() {
    return (
        <div className="space-y-6">
            <PointsHeader />

            <PointsStats />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 flex flex-col h-full">
                    <TopOffenders />
                </div>
                <div className="lg:col-span-8 flex flex-col h-full">
                    <RemovalRequests />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <RecentHistory />
                <RemovalHistory />
            </div>
        </div>
    )
}
