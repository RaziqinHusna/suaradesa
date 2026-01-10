import React, { useState } from 'react';
import { Card, CardContent, Box } from '@mui/material';
import { grey } from '@mui/material/colors';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { ChartDataPoint } from '../constants/themeConstants';
import { renderActiveShape } from '../utils/dashboardHelpers';

interface CategoryPieChartProps {
  data: ChartDataPoint[];
}

const RADIAN = Math.PI / 180;

const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent * 100 < 5) return null; 
  
  const isLight = ['Electrical', 'Locksmith', 'Appliance'].includes(name);
  return (
    <text x={x} y={y} fill={isLight ? "black" : "white"} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" style={{ fontSize: '12px', fontWeight: 'bold' }}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState(-1);

  return (
    <Card sx={{ borderRadius: '25px', boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)', border: `1px solid ${grey[300]}` }}>
      <Box sx={{ px: 3, pt: 3 }}>
        <h2 style={{ margin: 0 }}>By Category</h2>
      </Box>
      <CardContent sx={{ pt: 0 }}>
        <Box sx={{ height: { xs: 450, md: 350 }, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}> 
          {data.length === 0 || data.every(d => d.value === 0) ? (
            <div style={{ textAlign: 'center', color: 'gray', fontStyle: 'italic' }}>
              <p>No categories found for this period.</p>
            </div>
          ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={0}
                outerRadius={100}
                label={renderLabel}
                labelLine={false}
                
                // -----------------------------------------------------------
                // @ts-expect-error: Recharts types are missing activeIndex, but it is valid
                activeIndex={activeIndex}
                // -----------------------------------------------------------
                
                activeShape={renderActiveShape}
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(-1)}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [`${value} complaints`, name]} />
              <Legend layout="horizontal" verticalAlign="bottom" wrapperStyle={{ paddingTop: '20px' }} />
            </PieChart>
          </ResponsiveContainer>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};