#include <stdint.h>

uint32_t xorshift32(const uint32_t state){
	const uint32_t no0 = 0 == state ? 1 : state;

	const uint32_t s0 = no0 ^ (no0 << 13);
	const uint32_t s1 = s0 ^ (s0 >> 17);
	const uint32_t s2 = s1 ^ (s1 << 5);

	return s2;
}

float u2f(const uint32_t rno){
	return (float)rno / 4294967295.0f;
}
