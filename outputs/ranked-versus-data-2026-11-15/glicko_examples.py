"""Ví dụ số cho cơ chế điểm Đấu xếp hạng (Glicko-2, cập nhật sau mỗi trận).
Hằng số đề xuất: tau=0.5, độ biến động ban đầu 0.06, RD sàn 60, trần 350, một "kỳ" = 1 ngày khi tính RD tăng do nghỉ."""
import math
Q = 173.7178

def g(phi): return 1 / math.sqrt(1 + 3 * phi * phi / math.pi ** 2)
def E(mu, mu_j, phi_j): return 1 / (1 + math.exp(-g(phi_j) * (mu - mu_j)))

def update(r, rd, vol, ro, rdo, s, tau=0.5, rd_min=60, rd_max=350):
    mu, phi = (r - 1500) / Q, rd / Q
    mu_j, phi_j = (ro - 1500) / Q, rdo / Q
    e = E(mu, mu_j, phi_j); gj = g(phi_j)
    v = 1 / (gj * gj * e * (1 - e))
    delta = v * gj * (s - e)
    a = math.log(vol * vol)
    f = lambda x: (math.exp(x) * (delta**2 - phi**2 - v - math.exp(x))) / (2 * (phi**2 + v + math.exp(x))**2) - (x - a) / tau**2
    A = a
    if delta**2 > phi**2 + v: B = math.log(delta**2 - phi**2 - v)
    else:
        k = 1
        while f(a - k * tau) < 0: k += 1
        B = a - k * tau
    fA, fB = f(A), f(B)
    while abs(B - A) > 1e-6:
        C = A + (A - B) * fA / (fB - fA); fC = f(C)
        if fC * fB <= 0: A, fA = B, fB
        else: fA /= 2
        B, fB = C, fC
    vol2 = math.exp(A / 2)
    phi_star = math.sqrt(phi**2 + vol2**2)
    phi2 = 1 / math.sqrt(1 / phi_star**2 + 1 / v)
    mu2 = mu + phi2**2 * gj * (s - e)
    rd2 = min(rd_max, max(rd_min, phi2 * Q))
    return 1500 + mu2 * Q, rd2, vol2, e

def show(label, r, rd, ro, rdo):
    w = update(r, rd, 0.06, ro, rdo, 1); l = update(r, rd, 0.06, ro, rdo, 0)
    print(f"{label}: kỳ vọng thắng {w[3]*100:.0f}% | thắng {w[0]-r:+.0f} | thua {l[0]-r:+.0f} | RD sau {w[1]:.0f}")

show('Ngang nhau, cả hai ổn định (1500/60 vs 1500/60)', 1500, 60, 1500, 60)
show('Gặp người hơn 100 (1500 vs 1600)', 1500, 60, 1600, 60)
show('Gặp người kém 100 (1500 vs 1400)', 1500, 60, 1400, 60)
show('Gặp người hơn 300 (1500 vs 1800)', 1500, 60, 1800, 60)
show('Người mới RD350 vs 1500/60', 1500, 350, 1500, 60)
show('Người mới RD250 (có NQ) vs 1500/60', 1500, 250, 1500, 60)
show('Đấu Máy (1500/60 vs Máy 1500/150)', 1500, 60, 1500, 150)
show('Đối thủ đang xếp lớp (1500/60 vs 1500/350)', 1500, 60, 1500, 350)

# 10 trận xếp lớp: người thực lực 1750, bắt đầu 1500/350, gặp đối thủ đúng bằng điểm hiện tại (RD 80)
r, rd, vol = 1500, 350, 0.06
res = [1, 1, 0, 1, 1, 1, 0, 1, 1, 0]
traj = []
for s in res:
    r2, rd2, vol, _ = update(r, rd, vol, r, 80, s); traj.append((s, round(r2 - r), round(r2), round(rd2))); r, rd = r2, rd2
print('Xếp lớp 10 trận (7 thắng/3 thua):', traj)

# Nghỉ chơi: RD tăng mỗi ngày theo sqrt(phi^2+vol^2)
for days in (7, 30, 90):
    phi = 60 / Q
    for _ in range(days): phi = math.sqrt(phi**2 + 0.06**2)
    print(f'Nghỉ {days} ngày: RD 60 -> {min(350, phi*Q):.0f}')
