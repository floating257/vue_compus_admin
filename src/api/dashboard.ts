import request from "@/utils/request";

// 首页顶部统计数据
export function getDashboardStatisticsApi() {
  return request({
    url: "/dashboard/statistics",
    method: "GET"
  })
}

// 数据看板专用数据
export function getDashboardBoardApi() {
  return request({
    url: "/dashboard/board",
    method: "GET"
  })
}

