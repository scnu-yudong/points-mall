import { useState, useEffect } from 'react';
import { getUserInfo, updateUserInfo, getAddresses, addAddress, updateAddress, deleteAddress } from '../services/auth';
import { rechargePoints } from '../services/product';
import { useAuthStore } from '../store/authStore';
import './Profile.css';

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const [userInfo, setUserInfo] = useState<any>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [showRecharge, setShowRecharge] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [userResponse, addressResponse] = await Promise.all([
        getUserInfo(),
        getAddresses(),
      ]);
      if (userResponse.success) {
        setUserInfo(userResponse.data);
        updateUser(userResponse.data);
      }
      if (addressResponse.success) {
        setAddresses(addressResponse.data);
      }
    } catch (error) {
      console.error('加载失败', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = {
      nickname: formData.get('nickname'),
      gender: formData.get('gender'),
      birthday: formData.get('birthday'),
      signature: formData.get('signature'),
    };

    try {
      const response = await updateUserInfo(data);
      if (response.success) {
        setUserInfo(response.data);
        updateUser(response.data);
        alert('更新成功');
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '更新失败');
    }
  };

  const handleRecharge = async () => {
    const amount = parseInt(rechargeAmount);
    if (!amount || amount <= 0) {
      alert('请输入有效的充值金额');
      return;
    }

    try {
      const response = await rechargePoints(amount, 'custom');
      if (response.success) {
        updateUser({ points: response.data.points });
        setShowRecharge(false);
        setRechargeAmount('');
        alert('充值成功！');
        loadData();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '充值失败');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = {
      receiverName: formData.get('receiverName'),
      receiverPhone: formData.get('receiverPhone'),
      province: formData.get('province'),
      city: formData.get('city'),
      district: formData.get('district'),
      detailAddress: formData.get('detailAddress'),
      isDefault: formData.get('isDefault') === 'on',
    };

    try {
      const response = await addAddress(data);
      if (response.success) {
        loadData();
        alert('地址添加成功');
        (e.target as HTMLFormElement).reset();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || '添加失败');
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!confirm('确定要删除吗？')) return;

    try {
      await deleteAddress(id);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || '删除失败');
    }
  };

  if (loading) return <div className="container text-center">加载中...</div>;

  return (
    <div className="container">
      <h1>个人中心</h1>
      <div className="profile-content">
        <div className="card">
          <h2>个人信息</h2>
          <form onSubmit={handleUpdateInfo}>
            <div className="form-group">
              <label>手机号</label>
              <input type="text" value={userInfo?.phone || ''} disabled />
            </div>
            <div className="form-group">
              <label>昵称</label>
              <input type="text" name="nickname" defaultValue={userInfo?.nickname || ''} />
            </div>
            <div className="form-group">
              <label>性别</label>
              <select name="gender" defaultValue={userInfo?.gender || 'other'}>
                <option value="male">男</option>
                <option value="female">女</option>
                <option value="other">其他</option>
              </select>
            </div>
            <div className="form-group">
              <label>生日</label>
              <input type="date" name="birthday" defaultValue={userInfo?.birthday || ''} />
            </div>
            <div className="form-group">
              <label>个性签名</label>
              <textarea name="signature" defaultValue={userInfo?.signature || ''} rows={3} />
            </div>
            <button type="submit" className="btn btn-primary">保存</button>
          </form>
        </div>

        <div className="card">
          <h2>积分管理</h2>
          <div className="points-info">
            <p>当前积分: <strong>{userInfo?.points || 0}</strong></p>
            <button onClick={() => setShowRecharge(!showRecharge)} className="btn btn-primary">
              充值积分
            </button>
          </div>
          {showRecharge && (
            <div className="recharge-form">
              <input
                type="number"
                value={rechargeAmount}
                onChange={(e) => setRechargeAmount(e.target.value)}
                placeholder="输入充值金额"
              />
              <button onClick={handleRecharge} className="btn btn-primary">确认充值</button>
            </div>
          )}
        </div>

        <div className="card">
          <h2>收货地址</h2>
          <form onSubmit={handleAddAddress}>
            <div className="form-group">
              <label>收货人</label>
              <input type="text" name="receiverName" required />
            </div>
            <div className="form-group">
              <label>电话</label>
              <input type="text" name="receiverPhone" required />
            </div>
            <div className="form-group">
              <label>省份</label>
              <input type="text" name="province" required />
            </div>
            <div className="form-group">
              <label>城市</label>
              <input type="text" name="city" required />
            </div>
            <div className="form-group">
              <label>区县</label>
              <input type="text" name="district" required />
            </div>
            <div className="form-group">
              <label>详细地址</label>
              <input type="text" name="detailAddress" required />
            </div>
            <div className="form-group">
              <label>
                <input type="checkbox" name="isDefault" /> 设为默认地址
              </label>
            </div>
            <button type="submit" className="btn btn-primary">添加地址</button>
          </form>

          <div className="addresses-list">
            {addresses.map((addr) => (
              <div key={addr.id} className="address-item">
                <div>
                  <strong>{addr.receiverName}</strong> {addr.receiverPhone}
                  {addr.isDefault && <span className="default-badge">默认</span>}
                  <br />
                  {addr.province} {addr.city} {addr.district} {addr.detailAddress}
                </div>
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="btn btn-danger"
                >
                  删除
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}



