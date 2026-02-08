import request from "@/utils/request";

// 获取论坛列表
export function getForumListApi(params: any) {
  return request({
    url: "/forum/list",
    method: "GET",
    params
  })
}

// 审核论坛帖子
export function auditForumApi(data: any) {
  return request({
    url: "/forum/audit",
    method: "POST",
    data
  })
}

// 管理员删除帖子
export function deleteForumApi(data: any) {
  return request({
    url: "/forum/admin/post",
    method: "DELETE",
    data
  })
}

// 获取论坛详情
export function getForumDetailApi(params: any) {
  return request({
    url: "/forum/detail",
    method: "GET",
    params
  })
}

// 获取评论列表
export function getCommentListApi(params: any) {
  return request({
    url: "/forum/comment/list",
    method: "GET",
    params
  })
}

// 管理员删除评论
export function deleteCommentAdminApi(data: any) {
  return request({
    url: "/forum/comment/delete",
    method: "DELETE",
    data
  })
}

