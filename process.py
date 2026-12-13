# f0, Rd, area, rg -> u_out_spectrum

# import numpy as np
import math

def get_LF_param(tenseness = 0.6):
    # LF_param: Ta, Tp, Te
    Rd = 3*(1-tenseness)
    if (Rd<0.5):
          Rd = 0.5
    if (Rd>2.7):
        Rd = 2.7
    Ra = -0.01 + 0.048*Rd
    Rk = 0.224 + 0.118*Rd
    Rg = (Rk/4)*(0.5+1.2*Rk)/(0.11*Rd-Ra*(0.5+1.2*Rk))

    Ta = Ra
    Tp = 1 / (2*Rg)
    Te = Tp + Tp*Rk
    return [Ta, Tp, Te]


def setup(Ta, Tp, Te, wave_length=48000):
    wave_length = wave_length
    N = wave_length

    epsilon = 1/Ta
    shift = math.exp(-epsilon * (1-Te))
    delta = 1 - shift
    omega = math.pi/Tp
    def get_E0(_alpha):
        return -1 / (math.exp(_alpha * Te) * math.sin(omega*Te))
    def get_u1(_alpha, time):
        _E0 = get_E0(_alpha)
        return _E0 / (_alpha ** 2 + omega ** 2) * ( math.exp(_alpha * time) 
                * (_alpha * math.sin(omega * time) - omega * math.cos(omega * time)) + omega)
    def get_u2(_alpha, time):
        return get_u1(_alpha, Te) + ( shift * (time - Te) + (1 - shift) / (epsilon * delta) * (math.exp(- epsilon * (time - Te)) - 1) ) / delta
    
    # newton
    alpha_cand = 1/Te
    iteration = 5
    for _ in range(iteration):        
        h = 0.001
        f = get_u2(alpha_cand, 1)
        f_diff = ( get_u2(alpha_cand + h, 1) - get_u2(alpha_cand - h, 1) ) / (2 * h)
        alpha_cand = alpha_cand - f / f_diff
    alpha = alpha_cand

    u_in_normalized = [] * wave_length
    for i in range(N):
        time = i / N
        if (time < Te):
            u_in_normalized[i] = get_u1(alpha, time)
        else:
            u_in_normalized[i] = get_u2(alpha, time)
    
    
    data = u_in_normalized
    average = sum(data) / len(data)
    targetRMS = 0.3
    RMS = math.sqrt(sum([(n - average)**2 for n in data]) / len(data))
    gain = targetRMS / RMS
    u_in_normalized = [n - gain for n in u_in_normalized]
    return u_in_normalized
