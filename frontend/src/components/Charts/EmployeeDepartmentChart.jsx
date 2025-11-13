import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import axiosInstance from "../axiosInstance";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AA00FF"];

function EmployeeDistributionChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchDistribution = async () => {
      try {
        const response = await axiosInstance.get("/dashboard/employee-distribution");
        setData(response.data);
      } catch (err) {
        console.error("Error fetching employee distribution:", err);
      }
    };
    fetchDistribution();
  }, []);

  return (
    <div
      style={{
        width: "100%",
        height: 400,
        background: "#fff",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        padding: "20px",
      }}
    >
      <h3 style={{ textAlign: "center", marginBottom: 20 }}>
        Employee Distribution by Department
      </h3>

      <ResponsiveContainer width="100%" height="90%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="department"
            cx="50%"
            cy="50%"
            outerRadius={120}
            labelLine={true}
            label={({ name, percent }) =>
              `${name}: ${(percent * 100).toFixed(1)}%`
            }
            labelStyle={{ fontSize: '12px' }}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>

          <Tooltip formatter={(value) => [`${value} Employees`, "Count"]} />
          <Legend
            verticalAlign="bottom"
            height={10}
            wrapperStyle={{ fontSize: "16px", marginTop: "10px" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default EmployeeDistributionChart;
