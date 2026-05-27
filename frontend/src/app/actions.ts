"use server"

export async function submitFeedback(prevState: any, formData: FormData) {
  const email = formData.get('email') as string;
  const message = formData.get('message') as string;

  if (!email || !message) {
    return { success: false, message: "Vui lòng nhập đầy đủ thông tin" };
  }

  // Giả lập lưu feedback vào DB (dùng Server Actions)
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return { success: true, message: "Cảm ơn bạn đã đóng góp ý kiến! (Server Action)" };
}
