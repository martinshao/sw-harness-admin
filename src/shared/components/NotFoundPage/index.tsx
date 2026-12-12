import { Result } from 'antd';
import { Link } from 'react-router-dom';
export function NotFoundPage() {
  return (
    <Result
      status="404"
      title="404"
      subTitle="您访问的页面不存在"
      extra={<Link to="/customers">返回客户管理</Link>}
    />
  );
}
