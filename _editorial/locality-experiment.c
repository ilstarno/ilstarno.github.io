#define _POSIX_C_SOURCE 200809L
#include <assert.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

typedef struct { uint64_t v[8]; } Record;
_Static_assert(sizeof(Record) == 64, "record size");
static volatile uint64_t sink;

__attribute__((noipa)) static uint64_t aos_hot(const Record *a, size_t n) {
    uint64_t s = 0;
    for (size_t i = 0; i < n; ++i) s += a[i].v[0];
    return s;
}
__attribute__((noipa)) static uint64_t soa_hot(const uint64_t *b, size_t n) {
    uint64_t s = 0;
    for (size_t i = 0; i < n; ++i) s += b[i];
    return s;
}
__attribute__((noipa)) static uint64_t aos_all(const Record *a, size_t n) {
    uint64_t s = 0;
    for (size_t i = 0; i < n; ++i)
        for (size_t j = 0; j < 8; ++j) s += a[i].v[j];
    return s;
}
__attribute__((noipa)) static uint64_t soa_all(const uint64_t *b, size_t n) {
    uint64_t s = 0;
    for (size_t i = 0; i < n; ++i)
        for (size_t j = 0; j < 8; ++j) s += b[j*n+i];
    return s;
}
static double now(void) {
    struct timespec t;
    if (clock_gettime(CLOCK_MONOTONIC, &t)) abort();
    return t.tv_sec + t.tv_nsec * 1e-9;
}
static uint64_t scan(int k, const Record *a, const uint64_t *b, size_t n) {
    switch (k) {
        case 0: return aos_hot(a,n);
        case 1: return soa_hot(b,n);
        case 2: return aos_all(a,n);
        default: return soa_all(b,n);
    }
}
static int cmp(const void *x, const void *y) {
    double a=*(const double *)x, b=*(const double *)y;
    return (a>b)-(a<b);
}
int main(void) {
    const size_t sizes[] = {512, 65536, 4194304};
    const char *names[] = {"aos_hot", "soa_hot", "aos_all", "soa_all"};
    puts("records,kernel,reps,min_ns_per_record,median_ns_per_record,max_ns_per_record,checksum");
    for (size_t z=0; z<3; ++z) {
        size_t n=sizes[z], reps=16777216/n;
        Record *a=aligned_alloc(64,n*sizeof(*a));
        uint64_t *b=aligned_alloc(64,n*8*sizeof(*b));
        if (!a || !b) abort();
        uint64_t hot=0, all=0;
        for (size_t i=0; i<n; ++i) for (size_t j=0; j<8; ++j) {
            uint64_t v=(i*17+j*31)%1021;
            a[i].v[j]=b[j*n+i]=v;
            all+=v; if (j==0) hot+=v;
        }
        double samples[4][7];
        for (int r=0; r<7; ++r) for (int q=0; q<4; ++q) {
            int k=(q+r)%4;
            uint64_t expected=k<2?hot:all;
            assert(scan(k,a,b,n)==expected);
            double t=now();
            for (size_t p=0; p<reps; ++p) {
                __asm__ __volatile__("" ::: "memory");
                sink=scan(k,a,b,n);
            }
            samples[k][r]=(now()-t)*1e9/(n*reps);
            assert(sink==expected);
        }
        for (int k=0; k<4; ++k) {
            qsort(samples[k],7,sizeof(double),cmp);
            printf("%zu,%s,%zu,%.3f,%.3f,%.3f,%llu\n",n,names[k],reps,
                   samples[k][0],samples[k][3],samples[k][6],
                   (unsigned long long)(k<2?hot:all));
        }
        free(a); free(b);
    }
}
