import request from "@/utils/request";

// 获取学生列表
export function getStudentListApi(params: any) {
  return request({
    url: "/student/list",
    method: "GET",
    params
  })
}

// 添加学生
export function addStudentApi(data: any) {
  return request({
    url: "/student/add",
    method: "POST",
    data
  })
}

// 编辑学生
export function editStudentApi(data: any) {
  return request({
    url: "/student/edit",
    method: "POST",
    data
  })
}

// 删除学生
export function deleteStudentApi(id: number) {
  return request({
    url: `/student/${id}`,
    method: "DELETE"
  })
}

// 获取学生详情
export function getStudentDetailApi(params: any) {
  return request({
    url: "/student/detail",
    method: "GET",
    params
  })
}

// 重置学生密码
export function resetStudentPasswordApi(id: number) {
  return request({
    url: `/student/reset-password/${id}`,
    method: "POST"
  })
}