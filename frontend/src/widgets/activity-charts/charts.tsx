import { Card, Empty } from 'antd';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts';

const COLOR = '#1677ff';
const COLOR2 = '#52c41a';

interface ChartCardProps {
  title: string;
  height?: number;
  empty?: boolean;
  children: React.ReactElement;
}

function ChartCard({ title, height = 300, empty, children }: ChartCardProps) {
  return (
    <Card title={title}>
      {empty ? (
        <Empty description="Нет данных" />
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          {children}
        </ResponsiveContainer>
      )}
    </Card>
  );
}

/* Использование по дням */
export function UsageByDayChart({ data }: { data: { day: string; count: number }[] }) {
  return (
    <ChartCard title="Использование по дням" empty={data.length === 0}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" fontSize={11} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="count" name="Открытий" stroke={COLOR} strokeWidth={2} />
      </LineChart>
    </ChartCard>
  );
}

/* Использование по часам */
export function UsageByHourChart({ data }: { data: { hour: number; count: number }[] }) {
  return (
    <ChartCard title="Использование по часам суток" empty={data.every((d) => d.count === 0)}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} fontSize={11} />
        <YAxis allowDecimals={false} />
        <Tooltip labelFormatter={(h) => `${h}:00`} />
        <Bar dataKey="count" name="Открытий" fill={COLOR} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}

/* Распределение нагрузки по домам */
export function ByBuildingChart({ data }: { data: { name: string; count: number }[] }) {
  return (
    <ChartCard title="Распределение нагрузки по домам" empty={data.length === 0}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={90} fontSize={11} />
        <Tooltip />
        <Bar dataKey="count" name="Открытий" fill={COLOR2} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ChartCard>
  );
}

/* Прогноз загрузки */
export function ForecastChart({ data }: { data: { day: string; predicted: number }[] }) {
  return (
    <ChartCard title="Прогноз загрузки на 7 дней" empty={data.length === 0}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" fontSize={11} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="predicted"
          name="Прогноз открытий"
          stroke="#fa8c16"
          strokeDasharray="5 5"
          strokeWidth={2}
        />
      </LineChart>
    </ChartCard>
  );
}
